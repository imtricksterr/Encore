import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { MAX_RATING } from "@/lib/review-rules";

const REVIEW_LIMIT = 50;
const NEW_RELEASE_LIMIT = 5;

export function albumTag(id: string) {
  return `album:${id}`;
}

export async function getAlbum(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(albumTag(id));

  const album = await prisma.album.findUnique({
    where: { id },
    include: {
      artists: {
        orderBy: { position: "asc" },
        select: { artist: { select: { id: true, name: true } } },
      },
      tracks: {
        orderBy: { number: "asc" },
        select: { id: true, number: true, title: true, durationMs: true },
      },
    },
  });
  if (!album) return null;

  return {
    ...album,
    artists: album.artists.map((entry) => entry.artist),
    isReleased: !album.releaseDate || album.releaseDate <= new Date(),
  };
}

export async function getNewReleases() {
  "use cache";
  cacheLife("minutes");
  cacheTag("artists");

  return prisma.album.findMany({
    where: {
      releaseDate: { lte: new Date() },
      datePrecision: "DAY",
      type: { in: ["ALBUM", "EP", "SINGLE"] },
    },
    orderBy: { releaseDate: "desc" },
    take: NEW_RELEASE_LIMIT,
    select: {
      id: true,
      title: true,
      coverUrl: true,
      releaseDate: true,
      datePrecision: true,
      artists: {
        orderBy: { position: "asc" },
        select: { artist: { select: { name: true } } },
      },
    },
  });
}

export async function getAlbumRatings(albumId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(albumTag(albumId));

  const groups = await prisma.review.groupBy({
    by: ["rating"],
    where: { albumId, rating: { not: null } },
    _count: { _all: true },
  });

  const counts = Array.from(
    { length: MAX_RATING },
    (_, index) => groups.find((group) => group.rating === index + 1)?._count._all ?? 0,
  );
  const total = counts.reduce((sum, count) => sum + count, 0);
  const points = counts.reduce((sum, count, index) => sum + count * (index + 1), 0);

  return { counts, total, average: total > 0 ? points / total : null };
}

export async function getAlbumReviews(albumId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(albumTag(albumId));

  return prisma.review.findMany({
    where: { albumId, body: { not: null } },
    orderBy: { createdAt: "desc" },
    take: REVIEW_LIMIT,
    select: {
      id: true,
      rating: true,
      body: true,
      createdAt: true,
      user: { select: { id: true, name: true, username: true, image: true } },
    },
  });
}

export async function getUserReview(userId: string, albumId: string) {
  return prisma.review.findUnique({
    where: { userId_albumId: { userId, albumId } },
    select: { id: true, rating: true, body: true },
  });
}
