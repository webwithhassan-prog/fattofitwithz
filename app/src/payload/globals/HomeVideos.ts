/**
 * "Learn from Zaineb" video slider on the homepage (admin > Website > Homepage videos).
 * Paste a YouTube link and a short title; drag rows to change the order. Read by getHomeVideos() in src/lib/content.ts.
 */
import type { GlobalConfig } from "payload";
import { revalidateGlobalAfterChange } from "../hooks/revalidateSite";
import { rowLabel } from "../fields/rowLabel";
import { parseYoutubeId } from "../../lib/youtube";

export const HomeVideos: GlobalConfig = {
  slug: "home-videos",
  label: "Homepage videos",
  admin: {
    group: "Website",
    description: 'The "Learn from Zaineb" video slider on the homepage. Paste any YouTube link (for example https://youtu.be/...) and a short title, then Save. Drag a row to change the order.',
  },
  hooks: { afterChange: [revalidateGlobalAfterChange] },
  fields: [
    {
      name: "videos",
      type: "array",
      labels: { singular: "Video", plural: "Videos" },
      maxRows: 12,
      admin: { components: { RowLabel: rowLabel("{title}", "Video") } },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "url",
              type: "text",
              required: true,
              label: "YouTube link",
              admin: { placeholder: "https://youtu.be/..." },
              validate: (value: string | null | undefined) => (value && parseYoutubeId(value) ? true : "Please paste a YouTube video link"),
            },
            { name: "title", type: "text", required: true, label: "Title on the website" },
          ],
        },
      ],
    },
  ],
};
