import { Artwork } from "@/components/artwork";
import { StarRating } from "@/components/star-rating";
import { getAlbumReviews } from "@/lib/albums";
import { formatDate } from "@/lib/format";

export async function ReviewList({ albumId }: { albumId: string }) {
  const reviews = await getAlbumReviews(albumId);
  if (reviews.length === 0) return <p className="text-neutral-500">No written reviews yet.</p>;

  return (
    <ul className="flex flex-col divide-y divide-neutral-500/20">
      {reviews.map((review) => {
        const name = review.user.name ?? review.user.username ?? "Encore listener";
        return (
          <li key={review.id} className="flex gap-4 py-5">
            <div className="w-10 shrink-0">
              <Artwork src={review.user.image} name={name} sizes="40px" rounded="rounded-full" />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-medium">{name}</span>
                {review.rating && <StarRating rating={review.rating} />}
                <span className="text-neutral-500">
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
