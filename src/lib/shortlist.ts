import {
  buildAffinities,
  getAffinity,
  titleKeys,
  type Candidate,
  type Taste,
  type TasteArtist,
} from "@/lib/recommend";
import { toSearchText } from "@/lib/search-text";

const SHORTLIST_LIMIT = 140;
const MENTIONED_LIMIT = 90;
const ALBUMS_PER_ARTIST = 3;
const ALBUMS_PER_NAMED_ARTIST = 8;
const TYPE_ORDER = ["ALBUM", "EP", "SINGLE"];

export function mentions(request: string, phrase: string) {
  const words = request.split(/\s+/).map(toSearchText).filter(Boolean);
  const target = toSearchText(phrase);
  if (!target) return false;

  return words.some((_, start) => {
    let joined = "";
    for (const word of words.slice(start)) {
      joined += word;
      if (joined === target) return true;
      if (joined.length > target.length) return false;
    }
    return false;
  });
}

export function buildShortlist<T extends Candidate>(
  candidates: T[],
  taste: Taste,
  request: string,
): T[] {
  const affinities = buildAffinities(taste);
  const knownAlbums = [...taste.ratings.map((entry) => entry.album), ...taste.favoriteAlbums];
  const knownIds = new Set(knownAlbums.map((album) => album.id));
  const usedTitles = new Set(knownAlbums.flatMap(titleKeys));

  const groups = new Map<string, { artist: TasteArtist; albums: T[] }>();
  for (const album of candidates) {
    const [artist] = album.artists;
    if (!artist || knownIds.has(album.id)) continue;
    const group = groups.get(artist.id) ?? { artist, albums: [] };
    group.albums.push(album);
    groups.set(artist.id, group);
  }

  const ranked = [...groups.values()]
    .map((group) => {
      const isNamed = mentions(request, group.artist.name);
      const matchesGenre = group.artist.genres.some((genre) => mentions(request, genre));
      const genreAffinity = group.artist.genres.reduce(
        (sum, genre) => sum + getAffinity(affinities.genres, genre),
        0,
      );
      const affinity = getAffinity(affinities.artists, group.artist.id) + genreAffinity;
      const albums = group.albums
        .toSorted(
          (a, b) =>
            TYPE_ORDER.indexOf(a.type) - TYPE_ORDER.indexOf(b.type) ||
            b.ratingCount - a.ratingCount ||
            (b.releaseDate?.getTime() ?? 0) - (a.releaseDate?.getTime() ?? 0),
        )
        .filter((album) => {
          const keys = titleKeys(album);
          if (keys.some((key) => usedTitles.has(key))) return false;
          for (const key of keys) usedTitles.add(key);
          return true;
        })
        .slice(0, isNamed ? ALBUMS_PER_NAMED_ARTIST : ALBUMS_PER_ARTIST);
      return { albums, priority: isNamed ? 2 : matchesGenre ? 1 : 0, affinity, count: 0 };
    })
    .toSorted((a, b) => b.priority - a.priority || b.affinity - a.affinity);

  let remaining = SHORTLIST_LIMIT;
  const mentioned = ranked.filter((group) => group.priority > 0);
  let mentionedRemaining = MENTIONED_LIMIT;
  for (const group of mentioned) {
    group.count = Math.min(group.albums.length, mentionedRemaining);
    mentionedRemaining -= group.count;
    remaining -= group.count;
  }

  for (let round = 1; round <= ALBUMS_PER_ARTIST; round++) {
    for (const group of ranked) {
      if (remaining === 0) break;
      if (group.count >= round || group.albums.length < round) continue;
      group.count++;
      remaining--;
    }
  }

  return ranked.flatMap((group) => group.albums.slice(0, group.count));
}
