"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { albumTag } from "@/lib/albums";
import { prisma } from "@/lib/prisma";
import { userTag } from "@/lib/users";
import { MAX_RATING, MAX_REVIEW_LENGTH, type ReviewFormState } from "@/lib/review-rules";

const albumIdSchema = z.string().min(1).max(64);

const reviewSchema = z.object({
  rating: z.coerce
    .number("Choose a star rating first.")
    .int("Choose a star rating first.")
    .min(1, "Choose a star rating first.")
    .max(MAX_RATING, "Choose a star rating first."),
  body: z
    .string()
    .trim()
    .max(MAX_REVIEW_LENGTH, `Reviews can be up to ${MAX_REVIEW_LENGTH} characters.`),
});

export async function saveReview(
  _previous: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const userId = (await auth())?.user?.id;
  if (!userId) return { error: "Sign in to review this album." };

  const parsedId = albumIdSchema.safeParse(formData.get("albumId"));
  const parsed = reviewSchema.safeParse({
    rating: formData.get("rating"),
    body: formData.get("body") ?? "",
  });
  if (!parsedId.success) return { error: "This album could not be found." };
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const album = await prisma.album.findUnique({
    where: { id: parsedId.data },
    select: { id: true, releaseDate: true },
  });
  if (!album) return { error: "This album could not be found." };
  if (album.releaseDate && album.releaseDate > new Date()) {
    return { error: "This album is not out yet." };
  }

  const review = { rating: parsed.data.rating, body: parsed.data.body || null };
  await prisma.review.upsert({
    where: { userId_albumId: { userId, albumId: album.id } },
    create: { userId, albumId: album.id, ...review },
    update: review,
  });

  updateTag(albumTag(album.id));
  updateTag(userTag(userId));
  updateTag("trending");
  return { success: true };
}

export async function deleteReview(albumId: string) {
  const userId = (await auth())?.user?.id;
  const parsedId = albumIdSchema.safeParse(albumId);
  if (!userId || !parsedId.success) return;

  await prisma.review.deleteMany({ where: { userId, albumId: parsedId.data } });
  updateTag(albumTag(parsedId.data));
  updateTag(userTag(userId));
  updateTag("trending");
}
