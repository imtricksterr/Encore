import { AlbumCard } from "@/components/album-card";
import { getNewReleases } from "@/lib/albums";
import { formatDate } from "@/lib/format";

export async function NewReleases() {
  const albums = await getNewReleases();

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-semibold">New releases</h2>
      {albums.length === 0 && <p className="text-muted">No releases have been added yet.</p>}
      <ul className="grid grid-cols-2 gap-5 empty:hidden sm:grid-cols-3 md:grid-cols-5">
        {albums.map((album) => (
          <li key={album.id}>
            <AlbumCard
              album={album}
              sizes="(min-width: 768px) 20vw, (min-width: 640px) 33vw, 50vw"
              eager
            >
              <p className="text-sm">
                {album.artists.map(({ artist }) => artist.name).join(", ")}
              </p>
              <p className="text-sm text-muted">
                {formatDate(album.releaseDate, album.datePrecision)}
              </p>
            </AlbumCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
