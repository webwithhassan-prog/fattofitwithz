/**
 * YouTube links -> video id. Accepts every usual link form:
 *   https://youtu.be/e-ZwzHHeAIg?si=...   https://www.youtube.com/watch?v=e-ZwzHHeAIg
 *   https://www.youtube.com/shorts/e-ZwzHHeAIg   https://www.youtube.com/embed/e-ZwzHHeAIg
 */
export function parseYoutubeId(url: string): string | null {
  const match = url.trim().match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/);
  return match ? match[1] : null;
}
