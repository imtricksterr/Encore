import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { albumCardSelect, userTag } from "@/lib/users";

const FAVORITE_LIMIT = 50;

export async function getFavoriteAlbums(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(userId));

  const favorites = await prisma.favoriteAlbum.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: FAVORITE_LIMIT,
    select: { album: { select: albumCardSelect } },
  });
  return favorites.map((favorite) => favorite.album);
}

export async function getFavoriteArtists(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(userId));

  const favorites = await prisma.favoriteArtist.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: FAVORITE_LIMIT,
    select: { artist: { select: { id: true, name: true, imageUrl: true } } },
  });
  return favorites.map((favorite) => favorite.artist);
}

export async function isFavoriteAlbum(userId: string, albumId: string) {
  const favorite = await prisma.favoriteAlbum.findUnique({
    where: { userId_albumId: { userId, albumId } },
    select: { albumId: true },
  });
  return favorite !== null;
}

export async function isFavoriteArtist(userId: string, artistId: string) {
  const favorite = await prisma.favoriteArtist.findUnique({
    where: { userId_artistId: { userId, artistId } },
    select: { artistId: true },
  });
  return favorite !== null;
}
