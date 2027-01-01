"use server";

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { auth } from "@/auth";
import type { RecommendationItem } from "@/components/recommendation-grid";
import { askForPicks } from "@/lib/discover";
import { MAX_REQUEST_LENGTH, type DiscoverState } from "@/lib/discover-rules";
import {
  getRemainingRequests,
  recordTokens,
  refundRequest,
  reserveRequest,
} from "@/lib/discover-usage";
import { recommendAlbums } from "@/lib/recommend";
import { buildShortlist } from "@/lib/shortlist";
import { getTasteAndCandidates } from "@/lib/taste";

const FALLBACK_LIMIT = 5;

const LIMIT_MESSAGES = {
  user: "You've used all of today's requests. They reset at midnight UTC.",
  site: "Encore has reached its Discover limit for today. It resets at midnight UTC.",
};

const requestSchema = z
  .string()
  .trim()
  .min(1, "Describe what you want to hear first.")
  .max(MAX_REQUEST_LENGTH, `Requests can be up to ${MAX_REQUEST_LENGTH} characters.`);

function toItems(entries: RecommendationItem[]): RecommendationItem[] {
  return entries.map(({ album, reason }) => ({
    album: {
      id: album.id,
      title: album.title,
      coverUrl: album.coverUrl,
      artists: album.artists.map((artist) => ({ name: artist.name })),
    },
    reason,
  }));
}

export async function discoverAlbums(
  _previous: DiscoverState,
  formData: FormData,
): Promise<DiscoverState> {
  const userId = (await auth())?.user?.id;
  if (!userId) return { error: "Sign in to use Discover." };

  const parsed = requestSchema.safeParse(formData.get("request"));
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0].message,
      remaining: await getRemainingRequests(userId),
    };
  }

  const request = parsed.data;
  const { candidates, taste } = await getTasteAndCandidates(userId);
  const fallback = async (message: string): Promise<DiscoverState> => ({
    request,
    message,
    isFallback: true,
    recommendations: toItems(recommendAlbums(candidates, taste, FALLBACK_LIMIT)),
    remaining: await getRemainingRequests(userId),
  });

  const reservation = await reserveRequest(userId);
  if ("blockedBy" in reservation) return fallback(LIMIT_MESSAGES[reservation.blockedBy]);
  const { day } = reservation;

  try {
    const shortlist = buildShortlist(candidates, taste, request);
    const { answer, stopReason, tokens } = await askForPicks(shortlist, taste, request);
    await recordTokens(userId, day, tokens);

    if (!answer) {
      console.error(`Discover returned no usable answer: ${stopReason}`);
      return fallback("Discover couldn't answer that one.");
    }
    return {
      request,
      message: answer.message,
      recommendations: toItems(answer.recommendations),
      remaining: await getRemainingRequests(userId),
    };
  } catch (error) {
    if (error instanceof Anthropic.APIError && error.status) await refundRequest(userId, day);
    console.error("Discover request failed:", error instanceof Error ? error.message : error);
    return fallback("Discover isn't available right now.");
  }
}
