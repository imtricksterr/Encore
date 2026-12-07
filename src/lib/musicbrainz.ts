import { z } from "zod";

// MusicBrainz API: https://musicbrainz.org/doc/MusicBrainz_API
// Rate limit: ~1 request/second. Results are cached by Next's fetch cache.
const MB_BASE = "https://musicbrainz.org/ws/2";
const USER_AGENT = process.env.MUSICBRAINZ_USER_AGENT ?? "Encore/0.1.0";

const releaseGroupSchema = z.object({
  id: z.string(),
  title: z.string(),
  "primary-type": z.string().nullish(),
  "first-release-date": z.string().nullish(),
  "artist-credit": z
    .array(z.object({ name: z.string(), artist: z.object({ id: z.string(), name: z.string() }) }))
    .default([]),
});

const searchSchema = z.object({
  "release-groups": z.array(releaseGroupSchema),
});

export type MbReleaseGroup = z.infer<typeof releaseGroupSchema>;

export async function searchAlbums(query: string, limit = 20): Promise<MbReleaseGroup[]> {
  const url = new URL(`${MB_BASE}/release-group`);
  url.searchParams.set("query", query);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("fmt", "json");

  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    next: { revalidate: 60 * 60 * 24 },
  });
  if (!res.ok) throw new Error(`MusicBrainz search failed: ${res.status}`);

  return searchSchema.parse(await res.json())["release-groups"];
}

/** Cover Art Archive front cover for a release group (redirects to the image). */
export function coverArtUrl(releaseGroupId: string, size: 250 | 500 | 1200 = 500) {
  return `https://coverartarchive.org/release-group/${releaseGroupId}/front-${size}`;
}
