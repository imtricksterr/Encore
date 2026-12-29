import { AlbumCard } from "@/components/album-card";
import { StarRating } from "@/components/star-rating";
import { getRecentAlbums } from "@/lib/activity";
import { formatDate } from "@/lib/format";

export async function RecentActivity({ userId }: { userId: string }) {
  const albums = await getRecentAlbums(userId);

  return (
    <section className="flex w-full max-w-lg shrink-0 flex-col gap-3 lg:w-lg">
      <h2 className="text-base font-semibold">Recent activity</h2>
      {albums.length === 0 && <p className="text-muted">No activity yet.</p>}
      <ul className="grid grid-cols-4 gap-3 empty:hidden">
        {albums.map((album) => (
          <li key={album.id}>
            <AlbumCard album={album} sizes="(min-width: 640px) 119px, 25vw" eager>
              <p className="flex flex-wrap items-center gap-x-2 text-xs sm:text-sm">
                {album.rating && <StarRating rating={album.rating} />}
                {album.isFavorite && (
                  <span className="text-accent">
                    <span aria-hidden>♥</span>
                    <span className="sr-only">Favorite</span>
                  </span>
                )}
              </p>
              <p className="text-xs text-muted">{formatDate(album.createdAt, "DAY")}</p>
            </AlbumCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
