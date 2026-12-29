"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { userTag } from "@/lib/users";

const favoriteSchema = z.object({
  kind: z.enum(["album", "artist"]),
  id: z.string().min(1).max(64),
  shouldFavorite: z.boolean(),
});

export async function setFavorite(kind: "album" | "artist", id: string, shouldFavorite: boolean) {
  const userId = (await auth())?.user?.id;
  const parsed = favoriteSchema.safeParse({ kind, id, shouldFavorite });
  if (!userId || !parsed.success) return;

  const favorite = parsed.data;

  if (favorite.kind === "album") {
    const entry = { userId, albumId: favorite.id };
    if (!favorite.shouldFavorite) {
      await prisma.favoriteAlbum.deleteMany({ where: entry });
    } else if (await prisma.album.findUnique({ where: { id: favorite.id }, select: { id: true } })) {
      await prisma.favoriteAlbum.createMany({ data: [entry], skipDuplicates: true });
    }
  } else {
    const entry = { userId, artistId: favorite.id };
    if (!favorite.shouldFavorite) {
      await prisma.favoriteArtist.deleteMany({ where: entry });
    } else if (await prisma.artist.findUnique({ where: { id: favorite.id }, select: { id: true } })) {
      await prisma.favoriteArtist.createMany({ data: [entry], skipDuplicates: true });
    }
  }

  updateTag(userTag(userId));
  updateTag("trending");
}
