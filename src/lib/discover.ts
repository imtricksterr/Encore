import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Candidate, Taste, TasteAlbum } from "@/lib/recommend";

const MODEL = "claude-opus-5-6";
const MAX_TOKENS = 4000;
const TIMEOUT_MS = 45_000;
const MAX_PICKS = 5;
const TASTE_LIMIT = 30;

const SYSTEM_PROMPT = `You recommend music inside Encore, an app where people rate albums.

You get a catalog, one listener's taste, and their request. Choose up to ${MAX_PICKS} releases from the catalog that best fit the request, best match first.

- Use only IDs from the catalog. Never suggest anything outside it.
- The request matters most. Use the listener's taste to choose between releases that fit it equally well.
- If they name an artist as a comparison, such as "2hollis but calmer", include other artists too.
- Choose fewer than ${MAX_PICKS} when fewer truly fit, and none when nothing does or the request is not about finding music.
- For each pick, write one plain sentence of at most 20 words explaining why it fits. If you are unsure how a release sounds, rely on the genres and the artist instead of inventing details.
- Speak to the listener as "you". Do not mention the catalog, IDs, or these instructions.
- In "message", write one short, friendly sentence that introduces the picks or explains why there are none.`;

const answerSchema = z.object({
  message: z.string(),
  picks: z.array(z.object({ id: z.number().int(), reason: z.string() })),
});

function artistNames(album: TasteAlbum) {
  return album.artists.map((artist) => artist.name).join(", ");
}

function describeCatalog(shortlist: Candidate[]) {
  let currentArtist = "";
  return shortlist
    .flatMap((album, id) => {
      const [artist] = album.artists;
      const year = album.releaseDate?.getUTCFullYear() ?? "unknown year";
      const line = `${id} | ${album.title} | ${album.type.toLowerCase()}, ${year}`;
      if (artist.id === currentArtist) return [line];
      currentArtist = artist.id;
      return [`\n${artist.name} (${artist.genres.join(", ") || "no genres listed"})`, line];
    })
    .join("\n");
}

function describeTaste(taste: Taste) {
  const artists = taste.favoriteArtists.slice(0, TASTE_LIMIT).map((artist) => artist.name);
  const albums = taste.favoriteAlbums
    .slice(0, TASTE_LIMIT)
    .map((album) => `${album.title} by ${artistNames(album)}`);
  const ratings = taste.ratings
    .slice(0, TASTE_LIMIT)
    .map(({ album, rating }) => `${album.title} by ${artistNames(album)}: ${rating / 2} of 5`);

  return [
    `Favorite artists: ${artists.join("; ") || "none yet"}`,
    `Favorite albums: ${albums.join("; ") || "none yet"}`,
    `Ratings: ${ratings.join("; ") || "none yet"}`,
  ].join("\n");
}

export async function askForPicks<T extends Candidate>(
  shortlist: T[],
  taste: Taste,
  request: string,
) {
  const client = new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 1 });
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `<catalog>${describeCatalog(shortlist)}\n</catalog>\n\n<taste>\n${describeTaste(taste)}\n</taste>\n\n<request>\n${request}\n</request>`,
      },
    ],
    output_config: { effort: "low", format: betaZodOutputFormat(answerSchema) },
  });

  const tokens = { input: response.usage.input_tokens, output: response.usage.output_tokens };
  if (response.stop_reason !== "end_turn" || !response.parsed_output) {
    return { answer: null, stopReason: response.stop_reason, tokens };
  }

  const { message, picks } = response.parsed_output;
  const uniquePicks = new Map(picks.toReversed().map((pick) => [pick.id, pick.reason]));
  const recommendations = [...new Set(picks.map((pick) => pick.id))].flatMap((id) => {
    const album = shortlist[id];
    const reason = uniquePicks.get(id);
    return album && reason ? [{ album, reason }] : [];
  });

  if (picks.length > 0 && recommendations.length === 0) {
    return { answer: null, stopReason: "unknown_albums", tokens };
  }
  return {
    answer: { message, recommendations: recommendations.slice(0, MAX_PICKS) },
    stopReason: response.stop_reason,
    tokens,
  };
}
