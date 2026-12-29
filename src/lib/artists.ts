import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { toSearchText } from "@/lib/search-text";

export async function getArtists() {
  "use cache";
  cacheLife("minutes");
  cacheTag("artists");

  return prisma.artist.findMany({
    where: { syncedAt: { not: null } },
    orderBy: { name: "asc" },
    select: { id: true, name: true, imageUrl: true, genres: true },
  });
}

export async function searchArtists(query: string) {
  const artists = await getArtists();
  const text = toSearchText(query);
  if (!text) return query ? [] : artists;

  const byName = artists.filter((artist) => toSearchText(artist.name).includes(text));
  const byGenre = artists.filter(
    (artist) =>
      !byName.includes(artist) &&
      artist.genres.some((genre) => toSearchText(genre).includes(text)),
  );
  return [...byName, ...byGenre];
}

export async function getArtist(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("artists");

  const artist = await prisma.artist.findUnique({
    where: { id },
    include: { albums: { select: { album: true } } },
  });
  if (!artist) return null;

  const now = new Date();
  const time = (date: Date | null) => date?.getTime() ?? 0;
  const albums = artist.albums
    .map((entry) => entry.album)
    .sort((a, b) => time(b.releaseDate) - time(a.releaseDate));

  return {
    ...artist,
    upcoming: albums.filter((album) => album.releaseDate && album.releaseDate > now).reverse(),
    released: albums.filter((album) => !album.releaseDate || album.releaseDate <= now),
  };
}

export type ArtistAlbum = NonNullable<Awaited<ReturnType<typeof getArtist>>>["released"][number];
