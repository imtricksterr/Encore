import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { recommendAlbums, type Taste, type TasteArtist } from "@/lib/recommend";
import { albumCardSelect, userTag } from "@/lib/users";

const artistSelect = { id: true, name: true, genres: true } as const;

const tasteAlbumSelect = {
  id: true,
  title: true,
  artists: { orderBy: { position: "asc" }, select: { artist: { select: artistSelect } } },
} as const;

function flattenArtists<T extends { artists: { artist: TasteArtist }[] }>(album: T) {
  const { artists, ...rest } = album;
  return { ...rest, artists: artists.map((entry) => entry.artist) };
}

async function getCandidates() {
  "use cache";
  cacheLife("minutes");
  cacheTag("artists");

  const [albums, ratings] = await Promise.all([
    prisma.album.findMany({
      where: {
        type: { in: ["ALBUM", "EP", "SINGLE"] },
        OR: [{ releaseDate: null }, { releaseDate: { lte: new Date() } }],
      },
      select: { ...albumCardSelect, ...tasteAlbumSelect, type: true, releaseDate: true },
    }),
    prisma.review.groupBy({
      by: ["albumId"],
      where: { rating: { not: null } },
      _sum: { rating: true },
      _count: { rating: true },
    }),
  ]);
  const ratingsByAlbum = new Map(ratings.map((entry) => [entry.albumId, entry]));

  return albums.map((album) => ({
    ...flattenArtists(album),
    ratingSum: ratingsByAlbum.get(album.id)?._sum.rating ?? 0,
    ratingCount: ratingsByAlbum.get(album.id)?._count.rating ?? 0,
  }));
}

async function getTaste(userId: string): Promise<Taste> {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(userId));

  const [reviews, favoriteAlbums, favoriteArtists] = await Promise.all([
    prisma.review.findMany({
      where: { userId, rating: { not: null } },
      orderBy: { updatedAt: "desc" },
      select: { rating: true, album: { select: tasteAlbumSelect } },
    }),
    prisma.favoriteAlbum.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { album: { select: tasteAlbumSelect } },
    }),
    prisma.favoriteArtist.findMany({
      where: { userId },
      select: { artist: { select: artistSelect } },
    }),
  ]);

  return {
    ratings: reviews.flatMap(({ rating, album }) =>
      rating === null ? [] : [{ rating, album: flattenArtists(album) }],
    ),
    favoriteAlbums: favoriteAlbums.map(({ album }) => flattenArtists(album)),
    favoriteArtists: favoriteArtists.map(({ artist }) => artist),
  };
}

export async function getTasteAndCandidates(userId: string) {
  const [candidates, taste] = await Promise.all([getCandidates(), getTaste(userId)]);
  return { candidates, taste };
}

export async function getRecommendations(userId: string) {
  const { candidates, taste } = await getTasteAndCandidates(userId);
  return recommendAlbums(candidates, taste);
}
