import type { Metadata } from "next";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { getArtists } from "@/lib/artists";

export const metadata: Metadata = { title: "Artists | Encore" };

export default async function ArtistsPage() {
  const artists = await getArtists();

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight">Artists</h1>
      {artists.length === 0 && <p className="text-neutral-500">No artists have been added yet.</p>}
      <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
        {artists.map((artist) => (
          <li key={artist.id}>
            <Link href={`/artists/${artist.id}`} className="group flex flex-col gap-3">
              <Artwork
                src={artist.imageUrl}
                name={artist.name}
                sizes="(min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw"
                rounded="rounded-full"
              />
              <div className="text-center">
                <p className="font-medium group-hover:underline">{artist.name}</p>
                <p className="text-sm text-neutral-500">{artist.genres[0]}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
