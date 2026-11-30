"use server";

/**
 * Saves the daily check-in on the dashboard home (water, sleep quality, workout).
 * Every tap saves straight away: the first tap of the day creates the day's row, later taps update it.
 *
 * Safety: the member comes from her login (never from the browser), her program must be running,
 * and the day must be today or yesterday in her own time zone (she can fill in yesterday's in the morning).
 */
import { z } from "zod";
import { getCurrentMember } from "@/lib/auth/session.server";
import { getPayloadClient } from "@/lib/payload.server";
import { loadMemberProgram } from "@/lib/members.server";
import { LIMITS, rateLimit } from "@/lib/rate-limit.server";
import { SLEEP_QUALITY, WATER_MAX, WORKOUT_DONE, isDay, shiftDay } from "@/lib/dailyLog";

export type CheckInResult = { ok: true } | { ok: false; error: string };

const Input = z.object({
  date: z.string().refine(isDay),
  waterGlasses: z.number().int().min(0).max(WATER_MAX).nullable().optional(),
  sleepQuality: z.enum(SLEEP_QUALITY.map((o) => o.value) as [string, ...string[]]).nullable().optional(),
  workoutDone: z.enum(WORKOUT_DONE.map((o) => o.value) as [string, ...string[]]).nullable().optional(),
});

export async function saveDailyLog(raw: z.input<typeof Input>): Promise<CheckInResult> {
  const parsed = Input.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Something looks wrong. Please refresh the page." };
  const { date, ...changes } = parsed.data;

  // Her own day: the browser sends it; it must be within a day of today's date anywhere in the world.
  const utcToday = new Date().toISOString().slice(0, 10);
  if (date < shiftDay(utcToday, -2) || date > shiftDay(utcToday, 1)) return { ok: false, error: "Please check your device's date." };

  const member = await getCurrentMember();
  if (!member) return { ok: false, error: "Your login has expired. Please refresh the page and log in again." };
  const limited = await rateLimit(LIMITS.dailyLog, `member:${member.id}`);
  if (!limited.ok) return { ok: false, error: limited.message };

  try {
    const payload = await getPayloadClient();
    const program = await loadMemberProgram(payload, member.id);
    if (!program?.active) return { ok: false, error: "Check-ins are open while your program is running." };

    const existing = (await payload.find({ collection: "daily-logs", where: { and: [{ member: { equals: member.id } }, { date: { equals: date } }] }, limit: 1, depth: 0 })).docs[0];
    const data = Object.fromEntries(Object.entries(changes).filter(([, v]) => v !== undefined));
    if (existing) await payload.update({ collection: "daily-logs", id: existing.id, data });
    else await payload.create({ collection: "daily-logs", data: { member: member.id, date, ...data } });
    return { ok: true };
  } catch (error) {
    console.error(`[daily-log] member ${member.id}, ${date}:`, error);
    return { ok: false, error: "Couldn't save. Please check your connection and try again." };
  }
}
