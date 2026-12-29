import { z } from "zod";

const MB_BASE = "https://musicbrainz.org/ws/2";
const USER_AGENT = process.env.MUSICBRAINZ_USER_AGENT ?? "Encore/0.1.0";
const REQUEST_INTERVAL_MS = 1100;
const MAX_ATTEMPTS = 8;
const PAGE_SIZE = 100;
const COVER_BATCH_SIZE = 5;

const releaseGroupSchema = z.object({
  id: z.string(),
  title: z.string(),
  "primary-type": z.string().nullish(),
  "secondary-types": z.array(z.string()).default([]),
  "first-release-date": z.string().nullish(),
  "artist-credit": z
    .array(z.object({ name: z.string(), artist: z.object({ id: z.string(), name: z.string() }) }))
    .default([]),
});

const searchSchema = z.object({
  "release-groups": z.array(releaseGroupSchema),
});

const browseSchema = searchSchema.extend({
  "release-group-count": z.number(),
});

const releaseSchema = z.object({
  date: z.string().nullish(),
  status: z.string().nullish(),
  "release-group": z.object({ id: z.string() }),
  media: z
    .array(
      z.object({
        tracks: z
          .array(
            z.object({ id: z.string(), title: z.string(), length: z.number().nullish() }),
          )
          .default([]),
      }),
    )
    .default([]),
});

const releasePageSchema = z.object({
  "release-count": z.number(),
  releases: z.array(releaseSchema),
});

const areaSchema = z.object({ name: z.string() }).nullish();

const artistSchema = z.object({
  id: z.string(),
  name: z.string(),
  "sort-name": z.string(),
  area: areaSchema,
  "begin-area": areaSchema,
  genres: z.array(z.object({ name: z.string(), count: z.number() })).default([]),
  relations: z
    .array(z.object({ type: z.string(), url: z.object({ resource: z.string() }) }))
    .default([]),
});

export type MbReleaseGroup = z.infer<typeof releaseGroupSchema>;
export type MbRelease = z.infer<typeof releaseSchema>;
export type MbArtist = z.infer<typeof artistSchema>;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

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

async function requestWithRetry(path: string, params: Record<string, string>): Promise<unknown> {
  const url = new URL(`${MB_BASE}/${path}`);
  url.search = new URLSearchParams({ ...params, fmt: "json" }).toString();

  for (let attempt = 1; ; attempt++) {
    await wait(REQUEST_INTERVAL_MS * attempt);
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
      signal: AbortSignal.timeout(20_000),
    }).catch((error: unknown) => {
      if (attempt >= MAX_ATTEMPTS) throw error;
      return null;
    });

    if (res?.ok) return res.json();
    const retryable = !res || res.status === 429 || res.status >= 500;
    if (!retryable || attempt >= MAX_ATTEMPTS) {
      throw new Error(`MusicBrainz request for ${path} failed: ${res?.status ?? "network error"}`);
    }
  }
}

export async function fetchArtist(mbid: string): Promise<MbArtist> {
  return artistSchema.parse(await requestWithRetry(`artist/${mbid}`, { inc: "url-rels+genres" }));
}

export async function fetchDiscography(mbid: string): Promise<MbReleaseGroup[]> {
  const releaseGroups: MbReleaseGroup[] = [];

  while (true) {
    const page = browseSchema.parse(
      await requestWithRetry("release-group", {
        artist: mbid,
        inc: "artist-credits",
        "release-group-status": "website-default",
        limit: String(PAGE_SIZE),
        offset: String(releaseGroups.length),
      }),
    );
    releaseGroups.push(...page["release-groups"]);

    const done = releaseGroups.length >= page["release-group-count"];
    if (done || page["release-groups"].length === 0) return releaseGroups;
  }
}

export async function fetchReleases(mbid: string): Promise<MbRelease[]> {
  const releases: MbRelease[] = [];

  while (true) {
    const page = releasePageSchema.parse(
      await requestWithRetry("release", {
        artist: mbid,
        inc: "recordings+release-groups+media",
        limit: String(PAGE_SIZE),
        offset: String(releases.length),
      }),
    );
    releases.push(...page.releases);

    const done = releases.length >= page["release-count"];
    if (done || page.releases.length === 0) return releases;
  }
}

export function coverArtUrl(releaseGroupId: string, size: 250 | 500 | 1200 = 500) {
  return `https://coverartarchive.org/release-group/${releaseGroupId}/front-${size}`;
}

export async function fetchCoverUrls(releaseGroupIds: string[]) {
  const coverUrls = new Map<string, string | null>();

  for (let start = 0; start < releaseGroupIds.length; start += COVER_BATCH_SIZE) {
    const batch = releaseGroupIds.slice(start, start + COVER_BATCH_SIZE);
    await Promise.all(
      batch.map(async (id) => {
        const url = coverArtUrl(id);
        const res = await fetch(url, {
          method: "HEAD",
          redirect: "manual",
          headers: { "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(20_000),
        }).catch(() => null);
        coverUrls.set(id, res?.status === 404 ? null : url);
      }),
    );
  }

  return coverUrls;
}
