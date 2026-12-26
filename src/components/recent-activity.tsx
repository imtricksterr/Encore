import { AlbumCard } from "@/components/album-card";
import { StarRating } from "@/components/star-rating";
import { getRecentAlbums } from "@/lib/activity";
import { formatDate } from "@/lib/format";

export async function RecentActivity({ userId }: { userId: string }) {
  const albums = await getRecentAlbums(userId);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">Recent activity</h2>
      {albums.length === 0 && <p className="text-muted">No activity yet.</p>}
      <ul className="grid grid-cols-2 gap-5 empty:hidden sm:grid-cols-4">
        {albums.map((album) => (
          <li key={album.id}>
            <AlbumCard album={album} sizes="(min-width: 640px) 25vw, 50vw">
              <p className="flex items-center gap-2 text-sm">
                {album.rating && <StarRating rating={album.rating} />}
                {album.isFavorite && (
                  <span className="text-accent">
                    <span aria-hidden>♥</span>
                    <span className="sr-only">Favorite</span>
                  </span>
                )}
              </p>
              <p className="text-sm text-muted">{formatDate(album.createdAt, "DAY")}</p>
            </AlbumCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
