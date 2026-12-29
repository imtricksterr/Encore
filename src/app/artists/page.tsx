import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Artwork } from "@/components/artwork";
import { searchArtists } from "@/lib/artists";

const BATCH_SIZE = 24;

type ArtistsPageProps = PageProps<"/artists">;

export const metadata: Metadata = { title: "Artists | Encore" };

async function ArtistResults({ searchParams }: Pick<ArtistsPageProps, "searchParams">) {
  const { q, show } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const artists = await searchArtists(query);
  const visibleCount = Math.max(Math.trunc(Number(show)) || BATCH_SIZE, BATCH_SIZE);
  const moreParams = new URLSearchParams({
    ...(query && { q: query }),
    show: String(visibleCount + BATCH_SIZE),
  });

  return (
    <>
      {query && (
        <p className="text-muted wrap-anywhere">
          {artists.length} {artists.length === 1 ? "result" : "results"} for “{query}”.{" "}
          <Link href="/artists" className="text-foreground underline">
            Show all artists
          </Link>
        </p>
      )}
      {!query && artists.length === 0 && (
        <p className="text-muted">No artists have been added yet.</p>
      )}
      <ul className="grid grid-cols-2 gap-6 empty:hidden sm:grid-cols-3 md:grid-cols-4">
        {artists.slice(0, visibleCount).map((artist, index) => (
          <li key={artist.id}>
            <Link href={`/artists/${artist.id}`} className="group flex flex-col gap-3">
              <Artwork
                src={artist.imageUrl}
                name={artist.name}
                sizes="(min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
                rounded="rounded-full"
                eager={index < 8}
              />
              <div className="text-center">
                <p className="font-medium group-hover:underline">{artist.name}</p>
                <p className="text-sm text-muted">{artist.genres[0]}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {artists.length > visibleCount && (
        <Link
          href={`/artists?${moreParams}`}
          scroll={false}
          className="self-center rounded-full border border-line bg-surface px-5 py-2 text-sm font-medium transition hover:border-accent"
        >
          Show more
        </Link>
      )}
    </>
  );
}

export default function ArtistsPage({ searchParams }: ArtistsPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight">Artists</h1>
      <Form action="/artists" className="flex gap-3">
        <input
          type="search"
          name="q"
          aria-label="Search artists by name or genre"
          placeholder="Search by name or genre"
          maxLength={100}
          className="w-full max-w-sm rounded-full border border-line bg-surface px-5 py-2 placeholder:text-muted"
        />
        <button className="cursor-pointer rounded-full bg-accent px-5 py-2 text-sm font-medium text-on-accent transition hover:opacity-80">
          Search
        </button>
      </Form>
      <Suspense fallback={<p className="text-muted">Loading artists...</p>}>
        <ArtistResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
