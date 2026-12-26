import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { albumCardSelect, personSelect, userTag } from "@/lib/users";

const RECENT_ALBUM_LIMIT = 4;
const FEED_LIMIT = 20;

export async function getRecentAlbums(userId: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(userTag(userId));

  const query = {
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: RECENT_ALBUM_LIMIT,
    select: {
      createdAt: true,
      album: {
        select: {
          ...albumCardSelect,
          reviews: { where: { userId }, select: { rating: true } },
          favorites: { where: { userId }, select: { userId: true } },
        },
      },
    },
  } as const;

  const [reviewed, favorited] = await Promise.all([
    prisma.review.findMany(query),
    prisma.favoriteAlbum.findMany(query),
  ]);

  const newestFirst = [...reviewed, ...favorited].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  );
  const uniqueAlbums = new Map(
    newestFirst.toReversed().map((entry) => [entry.album.id, entry] as const),
  );

  return [...uniqueAlbums.values()]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, RECENT_ALBUM_LIMIT)
    .map(({ album, createdAt }) => ({
      id: album.id,
      title: album.title,
      coverUrl: album.coverUrl,
      createdAt,
      rating: album.reviews[0]?.rating ?? null,
      isFavorite: album.favorites.length > 0,
    }));
}

export async function getFriendActivity(viewerId: string) {
  const byFriend = { followers: { some: { followerId: viewerId } } };
  const newest = { orderBy: { createdAt: "desc" }, take: FEED_LIMIT } as const;

  const [reviews, albums, artists, follows] = await Promise.all([
    prisma.review.findMany({
      where: { user: byFriend },
      ...newest,
      select: {
        id: true,
        rating: true,
        body: true,
        createdAt: true,
        user: { select: personSelect },
        album: { select: albumCardSelect },
      },
    }),
    prisma.favoriteAlbum.findMany({
      where: { user: byFriend },
      ...newest,
      select: {
        createdAt: true,
        user: { select: personSelect },
        album: { select: albumCardSelect },
      },
    }),
    prisma.favoriteArtist.findMany({
      where: { user: byFriend },
      ...newest,
      select: {
        createdAt: true,
        user: { select: personSelect },
        artist: { select: { id: true, name: true, imageUrl: true } },
      },
    }),
    prisma.follow.findMany({
      where: { follower: byFriend },
      ...newest,
      select: {
        createdAt: true,
        follower: { select: personSelect },
        following: { select: personSelect },
      },
    }),
  ]);

  return [
    ...reviews.map(({ id, ...review }) => ({
      kind: "review" as const,
      key: `review:${id}`,
      ...review,
    })),
    ...albums.map((favorite) => ({
      kind: "favoriteAlbum" as const,
      key: `album:${favorite.user.id}:${favorite.album.id}`,
      ...favorite,
    })),
    ...artists.map((favorite) => ({
      kind: "favoriteArtist" as const,
      key: `artist:${favorite.user.id}:${favorite.artist.id}`,
      ...favorite,
    })),
    ...follows.map(({ follower, following, createdAt }) => ({
      kind: "follow" as const,
      key: `follow:${follower.id}:${following.id}`,
      user: follower,
      following,
      createdAt,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, FEED_LIMIT);
}

export type FriendActivity = Awaited<ReturnType<typeof getFriendActivity>>[number];
