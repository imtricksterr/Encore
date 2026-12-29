import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { signInWithGitHub } from "@/app/actions/auth";
import { Artwork } from "@/components/artwork";
import { FavoriteButton } from "@/components/favorite-button";
import { RatingSummary } from "@/components/rating-summary";
import { ReviewDialog } from "@/components/review-dialog";
import { ReviewList } from "@/components/review-list";
import { TrackList } from "@/components/track-list";
import { getAlbum, getUserReview } from "@/lib/albums";
import { isFavoriteAlbum } from "@/lib/favorites";
import { formatDate } from "@/lib/format";
import { getCurrentUser } from "@/lib/session";

type AlbumPageProps = PageProps<"/albums/[id]">;

export async function generateMetadata({ params }: AlbumPageProps): Promise<Metadata> {
  const album = await getAlbum((await params).id);
  return { title: `${album?.title ?? "Album not found"} | Encore` };
}

async function YourReview({ albumId, albumTitle }: { albumId: string; albumTitle: string }) {
  const userId = (await getCurrentUser())?.id;

  if (!userId) {
    return (
      <form action={signInWithGitHub.bind(null, `/albums/${albumId}`)}>
        <button className="cursor-pointer text-sm underline">
          Sign in to rate, review, or favorite
        </button>
      </form>
    );
  }

  const [review, isFavorite] = await Promise.all([
    getUserReview(userId, albumId),
    isFavoriteAlbum(userId, albumId),
  ]);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <ReviewDialog albumId={albumId} albumTitle={albumTitle} review={review} />
      <FavoriteButton kind="album" id={albumId} isFavorite={isFavorite} />
    </div>
  );
}

async function AlbumDetails({ params }: Pick<AlbumPageProps, "params">) {
  const album = await getAlbum((await params).id);
  if (!album) notFound();

  return (
    <>
      <header className="flex flex-col gap-8 sm:flex-row sm:items-center">
        <div className="w-56 shrink-0 sm:w-72">
          <Artwork src={album.coverUrl} name={album.title} sizes="288px" eager />
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="text-4xl font-bold tracking-tight wrap-anywhere sm:text-5xl">
            {album.title}
          </h1>
          <ul className="flex flex-wrap gap-x-4 text-lg">
            {album.artists.map((artist) => (
              <li key={artist.id}>
                <Link href={`/artists/${artist.id}`} className="hover:underline">
                  {artist.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted">
            {formatDate(album.releaseDate, album.datePrecision)}
          </p>
          {album.isReleased && (
            <>
              <RatingSummary albumId={album.id} />
              <div className="flex min-h-10 items-center">
                <Suspense fallback={null}>
                  <YourReview albumId={album.id} albumTitle={album.title} />
                </Suspense>
              </div>
            </>
          )}
        </div>
      </header>
      <TrackList tracks={album.tracks} />
      {album.isReleased ? (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Reviews</h2>
          <ReviewList albumId={album.id} />
        </section>
      ) : (
        <p className="text-muted">Ratings and reviews open when this album is released.</p>
      )}
    </>
  );
}

export default function AlbumPage({ params }: AlbumPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-6 py-12">
      <Suspense fallback={<p className="text-muted">Loading album...</p>}>
        <AlbumDetails params={params} />
      </Suspense>
    </main>
  );
}
