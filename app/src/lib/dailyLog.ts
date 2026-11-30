/**
 * Daily check-in: what a client logs each day on her dashboard home (water, sleep quality, workout).
 * Shared by the database collection (src/payload/collections/DailyLogs.ts), the save action
 * (src/app/(frontend)/dashboard/checkin-actions.ts) and the card (src/components/dashboard/DailyCheckIn.tsx).
 */

/** Glasses of water (1 glass = 250 ml). 8 glasses = 2 litres. */
export const WATER_GOAL = 8;
export const WATER_MAX = 20;

export const SLEEP_QUALITY = [
  { value: "poor", label: "Poor" },
  { value: "okay", label: "Okay" },
  { value: "good", label: "Good" },
  { value: "great", label: "Great" },
] as const;
export type SleepQuality = (typeof SLEEP_QUALITY)[number]["value"];

export const WORKOUT_DONE = [
  { value: "yes", label: "Done" },
  { value: "no", label: "Not today" },
] as const;
export type WorkoutDone = (typeof WORKOUT_DONE)[number]["value"];

/** One day's check-in as the dashboard uses it. date = "2026-12-01" (her own day). */
export type DailyLogEntry = {
  date: string;
  waterGlasses: number | null;
  sleepQuality: SleepQuality | null;
  workoutDone: WorkoutDone | null;
};

/** "2026-12-01" + n days -> "2026-12-02" (no time zones involved). */
export function shiftDay(day: string, days: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
