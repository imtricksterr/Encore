import { StarRating } from "@/components/star-rating";
import { formatStars } from "@/lib/format";
import { getAlbumRatings } from "@/lib/albums";

export async function RatingSummary({ albumId }: { albumId: string }) {
  const { average, counts, total } = await getAlbumRatings(albumId);
  if (average === null) return <p className="text-neutral-500">No ratings yet.</p>;

  const highest = Math.max(...counts);

  return (
    <div className="flex flex-wrap items-end gap-6">
      <div className="flex flex-col gap-1">
        <p className="text-4xl font-bold">{(average / 2).toFixed(1)}</p>
        <StarRating rating={Math.round(average)} className="text-xl" />
        <p className="text-sm text-neutral-500">
          {total} {total === 1 ? "rating" : "ratings"}
        </p>
      </div>
      <ul className="flex h-20 w-48 items-end gap-1">
        {counts.map((count, index) => {
          const label = `${formatStars(index + 1)}: ${count}`;
          return (
            <li key={index} title={label} className="flex h-full flex-1 items-end">
              <span className="sr-only">{label}</span>
              <span
                aria-hidden
                className="min-h-px w-full rounded-t-sm bg-amber-500"
                style={{ height: `${(count / highest) * 100}%` }}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
