"use client";

/**
 * "Today's check-in" on the dashboard home: water glasses (− / +), sleep quality and workout done.
 * Every tap saves straight away (saveDailyLog in app/(frontend)/dashboard/checkin-actions.ts).
 * Below: her last 7 days (water bars, workout ticks, sleep dots) and her streak.
 * The coach sees the same data on the client's page in admin (Forms tab > Daily check-ins).
 *
 * "Today" is her own day (her device's date), so clients in every country log the right day.
 */
import { useRef, useState, useTransition } from "react";
import { saveDailyLog } from "@/app/(frontend)/dashboard/checkin-actions";
import { useClientValue } from "@/components/ui/hooks";
import { Check, Droplet, Flame, Moon, PlayCircle } from "@/components/ui/Icons";
import {
  SLEEP_QUALITY,
  WATER_GOAL,
  WATER_MAX,
  WORKOUT_DONE,
  shiftDay,
  type DailyLogEntry,
  type SleepQuality,
  type WorkoutDone,
} from "@/lib/dailyLog";

type Props = { logs: DailyLogEntry[] };

const localDay = () => new Date().toLocaleDateString("en-CA"); // "2026-12-01" on her device
const EMPTY = (date: string): DailyLogEntry => ({ date, waterGlasses: null, sleepQuality: null, workoutDone: null });
const SLEEP_COLOUR: Record<SleepQuality, string> = { poor: "bg-[#e9b7c9]", okay: "bg-[#f3c98b]", good: "bg-[#9fd4b0]", great: "bg-[#4fb37a]" };
const hasAny = (e?: DailyLogEntry) => Boolean(e && (e.waterGlasses || e.sleepQuality || e.workoutDone));

export function DailyCheckIn({ logs }: Props) {
  const today = useClientValue(localDay, ""); // "" while the server renders
  const [edits, setEdits] = useState<Record<string, DailyLogEntry>>({});
  const [status, setStatus] = useState<{ saved?: boolean; error?: string }>({});
  const [, startTransition] = useTransition();
  const saveTimer = useRef<number>(0);

  const byDay = new Map(logs.map((l) => [l.date, l]));
  const entryFor = (day: string) => edits[day] ?? byDay.get(day) ?? EMPTY(day);

  if (!today) return <section className="card min-h-[260px] p-5" aria-busy="true" aria-label="Today's check-in" />;
  const entry = entryFor(today);
  const water = entry.waterGlasses ?? 0;

  /** Updates the screen now and saves in the background; on an error the screen goes back. */
  const save = (change: Partial<Omit<DailyLogEntry, "date">>) => {
    const before = entry;
    const next = { ...entry, ...change };
    setEdits((all) => ({ ...all, [today]: next }));
    setStatus({});
    window.clearTimeout(saveTimer.current);
    startTransition(async () => {
      const result = await saveDailyLog({ date: today, ...change });
      if (result.ok) {
        setStatus({ saved: true });
        saveTimer.current = window.setTimeout(() => setStatus({}), 2000);
      } else {
        setEdits((all) => ({ ...all, [today]: before }));
        setStatus({ error: result.error });
      }
    });
  };

  // Last 7 days, oldest first, and the streak (days in a row with a check-in, up to today or yesterday)
  const week = Array.from({ length: 7 }, (_, i) => entryFor(shiftDay(today, i - 6)));
  let streak = 0;
  for (let day = hasAny(entry) ? today : shiftDay(today, -1); hasAny(entryFor(day)); day = shiftDay(day, -1)) streak++;

  return (
    <section className="card p-5 sm:p-6" aria-labelledby="checkin-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="checkin-title" className="text-xl text-brand-dark sm:text-2xl">Today&apos;s check-in</h2>
        <div className="text-sm text-muted" aria-live="polite">
          {status.error ? (
            <span className="text-brand-dark">{status.error}</span>
          ) : status.saved ? (
            <span className="inline-flex items-center gap-1"><Check className="h-4 w-4 text-brand-dark" /> Saved</span>
          ) : streak > 1 ? (
            <span className="inline-flex items-center gap-1"><Flame className="h-4 w-4 text-brand-dark" /> {streak >= 60 ? "60+" : streak}-day streak</span>
          ) : (
            "Tap to log your day"
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-3">
        {/* Water */}
        <div>
          <p className="field-label flex items-center gap-1.5"><Droplet className="h-4 w-4 text-brand-dark" /> Water</p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => save({ waterGlasses: Math.max(0, water - 1) })} disabled={water === 0} className="icon-btn h-11 w-11 border border-line bg-white text-xl disabled:opacity-40" aria-label="One glass less">−</button>
            <p className="min-w-[84px] text-center">
              <span className="font-display text-3xl tabular-nums">{water}</span>
              <span className="block text-xs text-muted">of {WATER_GOAL} glasses</span>
            </p>
            <button type="button" onClick={() => save({ waterGlasses: Math.min(WATER_MAX, water + 1) })} disabled={water >= WATER_MAX} className="icon-btn h-11 w-11 bg-brand text-xl text-ink disabled:opacity-40" aria-label="One glass more">+</button>
          </div>
          <div className="mt-2.5 flex gap-1" aria-hidden="true">
            {Array.from({ length: WATER_GOAL }, (_, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${i < water ? "bg-brand" : "bg-blush-2"}`} />
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">1 glass = 250 ml · goal 2 litres</p>
        </div>

        {/* Sleep */}
        <fieldset>
          <legend className="field-label flex items-center gap-1.5"><Moon className="h-4 w-4 text-brand-dark" /> Last night&apos;s sleep</legend>
          <div className="grid grid-cols-2 gap-2">
            {SLEEP_QUALITY.map((o) => (
              <Choice key={o.value} label={o.label} selected={entry.sleepQuality === o.value} onClick={() => save({ sleepQuality: entry.sleepQuality === o.value ? null : (o.value as SleepQuality) })} />
            ))}
          </div>
        </fieldset>

        {/* Workout */}
        <fieldset>
          <legend className="field-label flex items-center gap-1.5"><PlayCircle className="h-4 w-4 text-brand-dark" /> Workout today</legend>
          <div className="grid grid-cols-2 gap-2">
            {WORKOUT_DONE.map((o) => (
              <Choice key={o.value} label={o.label} selected={entry.workoutDone === o.value} onClick={() => save({ workoutDone: entry.workoutDone === o.value ? null : (o.value as WorkoutDone) })} />
            ))}
          </div>
        </fieldset>
      </div>

      {/* Last 7 days */}
      <div className="mt-6 border-t border-line pt-4">
        <p className="text-sm font-semibold">Your last 7 days</p>
        <ul className="mt-3 grid grid-cols-7 gap-1.5 sm:gap-3">
          {week.map((day) => {
            const glasses = day.waterGlasses ?? 0;
            const weekday = new Date(`${day.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
            const sleep = SLEEP_QUALITY.find((o) => o.value === day.sleepQuality)?.label;
            return (
              <li
                key={day.date}
                className={`flex flex-col items-center gap-1.5 rounded-[10px] py-2 ${day.date === today ? "bg-blush" : ""}`}
                aria-label={`${weekday}: ${glasses} glasses of water, sleep ${sleep ?? "not logged"}, workout ${day.workoutDone === "yes" ? "done" : day.workoutDone === "no" ? "not done" : "not logged"}`}
              >
                <span className="flex h-14 w-3.5 items-end overflow-hidden rounded-full bg-blush-2" aria-hidden="true">
                  <span className="w-full rounded-full bg-brand" style={{ height: `${Math.min(100, (glasses / WATER_GOAL) * 100)}%` }} />
                </span>
                <span className="text-[11px] tabular-nums text-muted" aria-hidden="true">{glasses || "–"}</span>
                <span className={`h-2.5 w-2.5 rounded-full ${day.sleepQuality ? SLEEP_COLOUR[day.sleepQuality] : "border border-line"}`} aria-hidden="true" />
                <span className={`grid h-5 w-5 place-items-center rounded-full ${day.workoutDone === "yes" ? "bg-brand text-ink" : "border border-line"}`} aria-hidden="true">
                  {day.workoutDone === "yes" ? <Check className="h-3 w-3" /> : null}
                </span>
                <span className={`text-[11px] ${day.date === today ? "font-semibold" : "text-muted"}`} aria-hidden="true">{day.date === today ? "Today" : weekday}</span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted" aria-hidden="true">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-brand" /> water</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#4fb37a]" /> sleep (green = great)</span>
          <span className="flex items-center gap-1"><span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-brand text-ink"><Check className="h-2 w-2" /></span> workout done</span>
        </p>
      </div>
    </section>
  );
}

/** A big tap target that shows as selected (tap again to clear). */
function Choice({ label, selected, onClick }: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-11 rounded-full border-2 px-3 text-[15px] font-medium transition ${selected ? "border-brand bg-brand text-ink" : "border-line bg-white hover:border-brand"}`}
    >
      {label}
    </button>
  );
}
