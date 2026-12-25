import { formatStars } from "@/lib/format";
import { MAX_RATING } from "@/lib/review-rules";

type StarsProps = { rating: number; className?: string };

export function Stars({ rating, className = "" }: StarsProps) {
  return (
    <span aria-hidden className={`relative inline-block leading-none whitespace-nowrap ${className}`}>
      <span className="text-neutral-500/40">★★★★★</span>
      <span
        className="absolute inset-y-0 left-0 overflow-hidden text-amber-500"
        style={{ width: `${(rating / MAX_RATING) * 100}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}

export function StarRating(props: StarsProps) {
  return (
    <span className="inline-flex">
      <Stars {...props} />
      <span className="sr-only">{formatStars(props.rating)}</span>
    </span>
  );
}
