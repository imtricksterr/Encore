import Link from "next/link";
import { Artwork } from "@/components/artwork";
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
            <Link href={`/albums/${album.id}`} className="group flex flex-col gap-2">
              <Artwork
                src={album.coverUrl}
                name={album.title}
                sizes="(min-width: 768px) 20vw, (min-width: 640px) 33vw, 50vw"
              />
              <div>
                <p className="text-sm font-medium wrap-break-word group-hover:underline">
                  {album.title}
                </p>
                <p className="text-sm text-neutral-500">
                  {formatDate(album.releaseDate, detailedDates ? album.datePrecision : "YEAR")}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
