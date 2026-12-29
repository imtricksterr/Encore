import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlbumGrid } from "@/components/album-grid";
import { Artwork } from "@/components/artwork";
import { FavoriteButton } from "@/components/favorite-button";
import { getArtist } from "@/lib/artists";
import { isFavoriteArtist } from "@/lib/favorites";
import { getCurrentUser } from "@/lib/session";

type ArtistPageProps = PageProps<"/artists/[id]">;

export async function generateMetadata({ params }: ArtistPageProps): Promise<Metadata> {
  const artist = await getArtist((await params).id);
  return { title: `${artist?.name ?? "Artist not found"} | Encore` };
}

async function ArtistFavorite({ artistId }: { artistId: string }) {
  const userId = (await getCurrentUser())?.id;
  if (!userId) return null;

  return (
    <FavoriteButton
      kind="artist"
      id={artistId}
      isFavorite={await isFavoriteArtist(userId, artistId)}
    />
  );
}

async function ArtistProfile({ params }: Pick<ArtistPageProps, "params">) {
  const artist = await getArtist((await params).id);
  if (!artist) notFound();

  const { released, upcoming } = artist;

  return (
    <>
      <header className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <div className="w-48 shrink-0 sm:w-60">
          <Artwork src={artist.imageUrl} name={artist.name} sizes="240px" eager />
        </div>
        <div className="flex flex-col gap-3">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{artist.name}</h1>
          <p className="text-sm text-muted">
            {[artist.origin, ...artist.genres].filter(Boolean).join(" · ")}
          </p>
          <Suspense fallback={null}>
            <ArtistFavorite artistId={artist.id} />
          </Suspense>
          <p className="max-w-prose leading-relaxed">
            {artist.bio ?? "No description is available for this artist yet."}
          </p>
          {artist.bioUrl && (
            <p className="text-xs text-muted">
              From{" "}
              <a href={artist.bioUrl} className="underline">
                Wikipedia
              </a>
              , licensed under{" "}
              <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline">
                CC BY-SA 4.0
              </a>
            </p>
          )}
        </div>
      </header>
      <AlbumGrid title="Upcoming releases" albums={upcoming} detailedDates />
      <AlbumGrid title="Albums" albums={released.filter((album) => album.type === "ALBUM")} />
      <AlbumGrid title="EPs" albums={released.filter((album) => album.type === "EP")} />
      <AlbumGrid title="Singles" albums={released.filter((album) => album.type === "SINGLE")} />
      <AlbumGrid
        title="Live, compilations, and remixes"
        albums={released.filter((album) => ["LIVE", "COMPILATION", "OTHER"].includes(album.type))}
      />
    </>
  );
}

export default function ArtistPage({ params }: ArtistPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <Link href="/artists" className="text-sm text-muted hover:underline">
        All artists
      </Link>
      <Suspense fallback={<p className="text-muted">Loading artist...</p>}>
        <ArtistProfile params={params} />
      </Suspense>
    </main>
  );
}
