import { z } from "zod";

const HEADERS = { "User-Agent": "Encore/0.1.0", Accept: "application/json" };

const deezerSchema = z.object({ picture_xl: z.string(), nb_fan: z.number() });

const wikidataSchema = z.object({
  entities: z.record(
    z.string(),
    z.object({
      sitelinks: z.object({ enwiki: z.object({ title: z.string() }).optional() }).optional(),
    }),
  ),
});

const wikidataSearchSchema = z.object({
  query: z.object({ search: z.array(z.object({ title: z.string() })) }),
});

const wikipediaSchema = z.object({
  type: z.string(),
  extract: z.string(),
  content_urls: z.object({ desktop: z.object({ page: z.string() }) }),
});

async function fetchJson<T>(url: string, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(15_000) });
    if (!res.ok) return null;
    const parsed = schema.safeParse(await res.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function matchIds(links: string[], pattern: RegExp): string[] {
  return links.flatMap((link) => link.match(pattern)?.[1] ?? []);
}

export async function fetchArtistImage(links: string[]): Promise<string | null> {
  const ids = matchIds(links, /deezer\.com\/(?:[a-z]{2}\/)?artist\/(\d+)/);
  const profiles = await Promise.all(
    ids.map((id) => fetchJson(`https://api.deezer.com/artist/${id}`, deezerSchema)),
  );
  const [best] = profiles
    .filter((profile) => profile !== null)
    .filter((profile) => !profile.picture_xl.includes("/artist//"))
    .sort((a, b) => b.nb_fan - a.nb_fan);
  return best?.picture_xl ?? null;
}

async function findWikidataId(mbid: string): Promise<string | null> {
  const query = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: `haswbstatement:P434=${mbid}`,
    format: "json",
  });
  const result = await fetchJson(
    `https://www.wikidata.org/w/api.php?${query}`,
    wikidataSearchSchema,
  );
  return result?.query.search[0]?.title ?? null;
}

export async function fetchArtistBio(
  mbid: string,
  links: string[],
): Promise<{ text: string; url: string } | null> {
  const [linkedId] = matchIds(links, /wikidata\.org\/wiki\/(Q\d+)/);
  const id = linkedId ?? (await findWikidataId(mbid));
  if (!id) return null;

  const query = new URLSearchParams({
    action: "wbgetentities",
    ids: id,
    props: "sitelinks",
    sitefilter: "enwiki",
    format: "json",
  });
  const wikidata = await fetchJson(`https://www.wikidata.org/w/api.php?${query}`, wikidataSchema);
  const title = wikidata?.entities[id]?.sitelinks?.enwiki?.title;
  if (!title) return null;

  const page = await fetchJson(
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replaceAll(" ", "_"))}`,
    wikipediaSchema,
  );
  if (!page || page.type !== "standard") return null;
  return { text: page.extract.trim(), url: page.content_urls.desktop.page };
}
