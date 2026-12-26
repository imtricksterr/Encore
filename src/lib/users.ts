import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";

const RATING_LIMIT = 30;
const PEOPLE_LIMIT = 50;

export const personSelect = { id: true, name: true, username: true, image: true } as const;

export const albumCardSelect = { id: true, title: true, coverUrl: true } as const;

export type Person = {
  id: string;
  name: string | null;
  username: string | null;
  image: string | null;
};

export function userTag(id: string) {
  return `user:${id}`;
}

export function displayName(user: { name?: string | null; username?: string | null }) {
  return user.name ?? user.username ?? "Encore listener";
}

export async function getProfile(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(id));

  return prisma.user.findUnique({
    where: { id },
    select: {
      ...personSelect,
      bio: true,
      createdAt: true,
      _count: { select: { followers: true, following: true, reviews: true } },
    },
  });
}

export async function getUserRatings(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(userId));

  return prisma.review.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: RATING_LIMIT,
    select: {
      id: true,
      rating: true,
      body: true,
      updatedAt: true,
      album: {
        select: {
          ...albumCardSelect,
          artists: {
            orderBy: { position: "asc" },
            select: { artist: { select: { name: true } } },
          },
        },
      },
    },
  });
}

export async function getFollowers(userId: string): Promise<Person[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(userId));

  const follows = await prisma.follow.findMany({
    where: { followingId: userId },
    orderBy: { createdAt: "desc" },
    take: PEOPLE_LIMIT,
    select: { follower: { select: personSelect } },
  });
  return follows.map((follow) => follow.follower);
}

export async function getFollowing(userId: string): Promise<Person[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(userId));

  const follows = await prisma.follow.findMany({
    where: { followerId: userId },
    orderBy: { createdAt: "desc" },
    take: PEOPLE_LIMIT,
    select: { following: { select: personSelect } },
  });
  return follows.map((follow) => follow.following);
}

export async function isFollowing(followerId: string, followingId: string) {
  const follow = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
    select: { followerId: true },
  });
  return follow !== null;
}

export async function searchPeople(query: string): Promise<Person[]> {
  return prisma.user.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { username: { contains: query, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    take: PEOPLE_LIMIT,
    select: personSelect,
  });
}
