import { AlbumCard } from "@/components/album-card";
import type { ArtistAlbum } from "@/lib/artists";
import { formatDate } from "@/lib/format";

type AlbumGridProps = {
  title: string;
  albums: ArtistAlbum[];
  detailedDates?: boolean;
};

export function AlbumGrid({ title, albums, detailedDates = false }: AlbumGridProps) {
  if (albums.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5">
        {albums.map((album) => (
          <li key={album.id}>
            <AlbumCard
              album={album}
              sizes="(min-width: 768px) 20vw, (min-width: 640px) 33vw, 50vw"
            >
              <p className="text-sm text-muted">
                {formatDate(album.releaseDate, detailedDates ? album.datePrecision : "YEAR")}
              </p>
            </AlbumCard>
          </li>
        ))}
      </ul>
    </section>
  );
}
