"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { userTag } from "@/lib/users";

const followSchema = z.object({
  userId: z.string().min(1).max(64),
  shouldFollow: z.boolean(),
});

export async function setFollow(userId: string, shouldFollow: boolean) {
  const followerId = (await auth())?.user?.id;
  const parsed = followSchema.safeParse({ userId, shouldFollow });
  if (!followerId || !parsed.success || parsed.data.userId === followerId) return;

  const followingId = parsed.data.userId;

  if (parsed.data.shouldFollow) {
    const target = await prisma.user.findUnique({
      where: { id: followingId },
      select: { id: true },
    });
    if (!target) return;
    await prisma.follow.createMany({
      data: [{ followerId, followingId }],
      skipDuplicates: true,
    });
  } else {
    await prisma.follow.deleteMany({ where: { followerId, followingId } });
  }

  updateTag(userTag(followerId));
  updateTag(userTag(followingId));
}
