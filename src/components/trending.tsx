import Link from "next/link";
import { AlbumCard } from "@/components/album-card";
import { Artwork } from "@/components/artwork";
import { getTrendingAlbums, getTrendingArtists } from "@/lib/trending";

const SIZES = "(min-width: 768px) 20vw, (min-width: 640px) 33vw, 50vw";
const GRID = "grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5";

function formatPeople(count: number) {
  return `${count} ${count === 1 ? "person" : "people"} this month`;
}

export async function Trending() {
  const [albums, artists] = await Promise.all([getTrendingAlbums(), getTrendingArtists()]);

  return (
    <>
      {albums.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Trending albums</h2>
          <ul className={GRID}>
            {albums.map((album) => (
              <li key={album.id}>
                <AlbumCard album={album} sizes={SIZES}>
                  <p className="text-sm">
                    {album.artists.map(({ artist }) => artist.name).join(", ")}
                  </p>
                  <p className="text-sm text-muted">{formatPeople(album.people)}</p>
                </AlbumCard>
              </li>
            ))}
          </ul>
        </section>
      )}
      {artists.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="text-2xl font-semibold">Trending artists</h2>
          <ul className={GRID}>
            {artists.map((artist) => (
              <li key={artist.id}>
                <Link
                  href={`/artists/${artist.id}`}
                  className="group flex flex-col items-center gap-2 text-center"
                >
                  <Artwork
                    src={artist.imageUrl}
                    name={artist.name}
                    sizes={SIZES}
                    rounded="rounded-full"
                  />
                  <div>
                    <p className="text-sm font-medium wrap-anywhere group-hover:underline">
                      {artist.name}
                    </p>
                    <p className="text-sm text-muted">{formatPeople(artist.people)}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
