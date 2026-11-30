/** Five gold star icons for "Rated 5 out of 5" (instead of typed star characters). */
import { StarFilled } from "./Icons";

export function Stars({ className = "", size = "h-4 w-4" }: { className?: string; size?: string }) {
  return (
    <span className={`inline-flex gap-0.5 text-gold ${className}`} role="img" aria-label="Rated 5 out of 5">
      {Array.from({ length: 5 }, (_, i) => (
        <StarFilled key={i} className={size} />
      ))}
    </span>
  );
}
