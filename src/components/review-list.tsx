import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { StarRating } from "@/components/star-rating";
import { getAlbumReviews } from "@/lib/albums";
import { formatDate } from "@/lib/format";
import { displayName } from "@/lib/users";

export async function ReviewList({ albumId }: { albumId: string }) {
  const reviews = await getAlbumReviews(albumId);
  if (reviews.length === 0) return <p className="text-muted">No written reviews yet.</p>;

  return (
    <ul className="flex flex-col divide-y divide-line">
      {reviews.map((review) => {
        const name = displayName(review.user);
        return (
          <li key={review.id} className="flex gap-4 py-5">
            <div className="w-10 shrink-0">
              <Artwork src={review.user.image} name={name} sizes="40px" rounded="rounded-full" />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <Link href={`/users/${review.user.id}`} className="font-medium hover:underline">
                  {name}
                </Link>
                {review.rating && <StarRating rating={review.rating} />}
                <span className="text-muted">
                  {formatDate(review.createdAt, "DAY")}
                </span>
              </div>
              <p className="max-w-prose whitespace-pre-line wrap-anywhere">{review.body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
