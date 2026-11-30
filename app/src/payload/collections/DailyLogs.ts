/**
 * Daily check-ins: each day the client taps her water glasses, sleep quality and whether she did
 * her workout, on her dashboard home (/dashboard). One row per client per day.
 * The coach sees them on the client's page (Forms tab > Daily check-ins). Not in the menu.
 */
import type { CollectionConfig } from "payload";
import { SLEEP_QUALITY, WATER_MAX, WORKOUT_DONE } from "../../lib/dailyLog";

export const DailyLogs: CollectionConfig = {
  slug: "daily-logs",
  labels: { singular: "Daily check-in", plural: "Daily check-ins" },
  defaultSort: "-date",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["date", "member", "waterGlasses", "sleepQuality", "workoutDone"],
    group: false, // shown on each client's page instead
    pagination: { defaultLimit: 50 },
    description: "What clients log each day on their dashboard: water, sleep and workout.",
  },
  // One check-in per client per day (the dashboard updates it when she taps again).
  indexes: [{ fields: ["member", "date"], unique: true }],
  hooks: {
    beforeChange: [
      // Readable title for lists, e.g. "Ayesha Khan · 2026-12-01"
      async ({ data, req, originalDoc }) => {
        const memberRef = data.member ?? originalDoc?.member;
        const memberId = typeof memberRef === "object" ? memberRef?.id : memberRef;
        const member = memberId ? await req.payload.findByID({ collection: "members", id: memberId, depth: 0, req }) : null;
        data.title = `${member?.displayName ?? "Client"} · ${data.date ?? originalDoc?.date ?? ""}`;
        return data;
      },
    ],
  },
  fields: [
    { name: "title", type: "text", admin: { hidden: true } },
    {
      type: "row",
      fields: [
        { name: "member", type: "relationship", relationTo: "members", required: true, index: true, label: "Client" },
        { name: "date", type: "text", required: true, index: true, label: "Day", admin: { description: "Her own day, e.g. 2026-12-01" } },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "waterGlasses", type: "number", min: 0, max: WATER_MAX, label: "Water (glasses)", admin: { description: "1 glass = 250 ml" } },
        { name: "sleepQuality", type: "select", label: "Sleep", options: SLEEP_QUALITY.map((o) => ({ ...o })) },
        { name: "workoutDone", type: "select", label: "Workout", options: WORKOUT_DONE.map((o) => ({ ...o })) },
      ],
    },
  ],
};
