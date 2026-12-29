import Link from "next/link";
import { AlbumCard } from "@/components/album-card";
import { Artwork } from "@/components/artwork";
import { getFavoriteAlbums, getFavoriteArtists } from "@/lib/favorites";

const SIZES = "(min-width: 640px) 20vw, 33vw";

export async function UserFavorites({ userId }: { userId: string }) {
  const [albums, artists] = await Promise.all([
    getFavoriteAlbums(userId),
    getFavoriteArtists(userId),
  ]);

  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Favorite albums</h2>
        {albums.length === 0 && <p className="text-muted">No favorite albums yet.</p>}
        <ul className="grid grid-cols-3 gap-5 empty:hidden sm:grid-cols-5">
          {albums.map((album) => (
            <li key={album.id}>
              <AlbumCard album={album} sizes={SIZES} eager />
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Favorite artists</h2>
        {artists.length === 0 && <p className="text-muted">No favorite artists yet.</p>}
        <ul className="grid grid-cols-3 gap-5 empty:hidden sm:grid-cols-5">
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
                <span className="text-sm font-medium wrap-anywhere group-hover:underline">
                  {artist.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
