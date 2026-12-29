import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

const TRENDING_DAYS = 30;
const TRENDING_LIMIT = 5;

type TrendingRow = { id: string; people: number };

function getStartDate() {
  return new Date(Date.now() - TRENDING_DAYS * 24 * 60 * 60 * 1000);
}

function sortByRows<T extends { id: string }>(rows: TrendingRow[], items: T[]) {
  const itemsById = new Map(items.map((item) => [item.id, item]));
  return rows.flatMap(({ id, people }) => {
    const item = itemsById.get(id);
    return item ? [{ ...item, people }] : [];
  });
}

export async function getTrendingAlbums() {
  "use cache";
  cacheLife("minutes");
  cacheTag("trending");

  const since = getStartDate();
  const rows = await prisma.$queryRaw<TrendingRow[]>`
    SELECT "albumId" AS id, COUNT(DISTINCT "userId")::int AS people
    FROM (
      SELECT "albumId", "userId", "createdAt" FROM "Review" WHERE "createdAt" >= ${since}
      UNION ALL
      SELECT "albumId", "userId", "createdAt" FROM "FavoriteAlbum" WHERE "createdAt" >= ${since}
    ) AS activity
    GROUP BY "albumId"
    ORDER BY people DESC, MAX("createdAt") DESC
    LIMIT ${TRENDING_LIMIT}
  `;
  const albums = await prisma.album.findMany({
    where: { id: { in: rows.map((row) => row.id) } },
    select: {
      id: true,
      title: true,
      coverUrl: true,
      artists: {
        orderBy: { position: "asc" },
        select: { artist: { select: { name: true } } },
      },
    },
  });
  return sortByRows(rows, albums);
}

export async function getTrendingArtists() {
  "use cache";
  cacheLife("minutes");
  cacheTag("trending");

  const since = getStartDate();
  const rows = await prisma.$queryRaw<TrendingRow[]>`
    SELECT "artistId" AS id, COUNT(DISTINCT "userId")::int AS people
    FROM (
      SELECT credit."artistId", review."userId", review."createdAt"
      FROM "Review" AS review
      JOIN "AlbumArtist" AS credit ON credit."albumId" = review."albumId"
      WHERE review."createdAt" >= ${since}
      UNION ALL
      SELECT credit."artistId", favorite."userId", favorite."createdAt"
      FROM "FavoriteAlbum" AS favorite
      JOIN "AlbumArtist" AS credit ON credit."albumId" = favorite."albumId"
      WHERE favorite."createdAt" >= ${since}
      UNION ALL
      SELECT "artistId", "userId", "createdAt" FROM "FavoriteArtist" WHERE "createdAt" >= ${since}
    ) AS activity
    GROUP BY "artistId"
    ORDER BY people DESC, MAX("createdAt") DESC
    LIMIT ${TRENDING_LIMIT}
  `;
  const artists = await prisma.artist.findMany({
    where: { id: { in: rows.map((row) => row.id) } },
    select: { id: true, name: true, imageUrl: true },
  });
  return sortByRows(rows, artists);
}
