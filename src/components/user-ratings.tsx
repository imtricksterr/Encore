import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { StarRating } from "@/components/star-rating";
import { formatDate } from "@/lib/format";
import { getUserRatings } from "@/lib/users";

export async function UserRatings({ userId }: { userId: string }) {
  const ratings = await getUserRatings(userId);

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-xl font-semibold">Recent ratings</h2>
      {ratings.length === 0 && <p className="text-muted">No ratings yet.</p>}
      <ul className="flex flex-col divide-y divide-line">
        {ratings.map(({ id, album, rating, body, updatedAt }) => (
          <li key={id} className="flex gap-4 py-4">
            <div className="w-16 shrink-0">
              <Artwork src={album.coverUrl} name={album.title} sizes="64px" />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <Link
                href={`/albums/${album.id}`}
                className="font-medium wrap-anywhere hover:underline"
              >
                {album.title}
              </Link>
              <p className="text-sm text-muted">
                {album.artists.map(({ artist }) => artist.name).join(", ")}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 text-sm">
                {rating && <StarRating rating={rating} />}
                <span className="text-muted">{formatDate(updatedAt, "DAY")}</span>
              </div>
              {body && (
                <p className="max-w-prose pt-1 whitespace-pre-line wrap-anywhere">{body}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
