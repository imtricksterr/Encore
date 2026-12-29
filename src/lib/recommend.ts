import type { AlbumType } from "@/generated/prisma/enums";
import { formatStars } from "@/lib/format";
import { MAX_RATING } from "@/lib/review-rules";

const ARTIST_WEIGHT = 3;
const GENRE_WEIGHT = 2;
const COMMUNITY_WEIGHT = 1;
const TYPE_BONUS: Partial<Record<AlbumType, number>> = { ALBUM: 0.3, EP: 0.2 };

const NEUTRAL_RATING = (MAX_RATING + 1) / 2;
const COMMUNITY_PRIOR_VOTES = 3;
const MAX_PER_ARTIST = 3;
const DEFAULT_LIMIT = 10;

export type TasteArtist = { id: string; name: string; genres: string[] };

export type TasteAlbum = { id: string; title: string; artists: TasteArtist[] };

export type Candidate = TasteAlbum & {
  type: AlbumType;
  releaseDate: Date | null;
  ratingSum: number;
  ratingCount: number;
};

export type Taste = {
  ratings: { rating: number; album: TasteAlbum }[];
  favoriteAlbums: TasteAlbum[];
  favoriteArtists: TasteArtist[];
};

export type Recommendation<T extends Candidate> = { album: T; score: number; reason: string };

type Tally = { total: number; count: number };

function ratingSignal(rating: number) {
  return (rating - NEUTRAL_RATING) / (MAX_RATING - NEUTRAL_RATING);
}

function addSignal(tallies: Map<string, Tally>, key: string, signal: number) {
  const tally = tallies.get(key) ?? { total: 0, count: 0 };
  tallies.set(key, { total: tally.total + signal, count: tally.count + 1 });
}

export function getAffinity(tallies: Map<string, Tally>, key: string) {
  const tally = tallies.get(key);
  return tally ? tally.total / (tally.count + 1) : 0;
}

function average(values: number[]) {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function buildAffinities(taste: Taste) {
  const artists = new Map<string, Tally>();
  const genres = new Map<string, Tally>();

  const addArtists = (entries: TasteArtist[], signal: number) => {
    for (const artist of entries) addSignal(artists, artist.id, signal);
    for (const genre of new Set(entries.flatMap((artist) => artist.genres))) {
      addSignal(genres, genre, signal);
    }
  };

  for (const { rating, album } of taste.ratings) addArtists(album.artists, ratingSignal(rating));
  for (const album of taste.favoriteAlbums) addArtists(album.artists, 1);
  for (const artist of taste.favoriteArtists) addArtists([artist], 1);

  return { artists, genres };
}

function communityScore({ ratingSum, ratingCount }: Candidate) {
  const smoothed =
    (ratingSum + NEUTRAL_RATING * COMMUNITY_PRIOR_VOTES) / (ratingCount + COMMUNITY_PRIOR_VOTES);
  return ratingSignal(smoothed);
}

export function titleKeys(album: TasteAlbum) {
  const title = album.title.trim().toLowerCase();
  return album.artists.map((artist) => `${artist.id}:${title}`);
}

function explain(album: Candidate, taste: Taste, genres: Map<string, Tally>) {
  const artistIds = new Set(album.artists.map((artist) => artist.id));
  const sharesArtist = (other: TasteAlbum) =>
    other.artists.some((artist) => artistIds.has(artist.id));

  const favoriteArtist = taste.favoriteArtists.find((artist) => artistIds.has(artist.id));
  if (favoriteArtist) return `${favoriteArtist.name} is one of your favorite artists`;

  const favoriteAlbum = taste.favoriteAlbums.find(sharesArtist);
  if (favoriteAlbum) return `You favorited ${favoriteAlbum.title}`;

  const [bestRated] = taste.ratings
    .filter((entry) => entry.rating > NEUTRAL_RATING && sharesArtist(entry.album))
    .toSorted((a, b) => b.rating - a.rating);
  if (bestRated) return `You gave ${bestRated.album.title} ${formatStars(bestRated.rating)}`;

  const sharedGenres = [...new Set(album.artists.flatMap((artist) => artist.genres))]
    .filter((genre) => getAffinity(genres, genre) > 0)
    .toSorted((a, b) => getAffinity(genres, b) - getAffinity(genres, a))
    .slice(0, 2);
  return `Matches your taste in ${sharedGenres.join(" and ")}`;
}

export function recommendAlbums<T extends Candidate>(
  candidates: T[],
  taste: Taste,
  limit = DEFAULT_LIMIT,
): Recommendation<T>[] {
  const { artists, genres } = buildAffinities(taste);
  const knownAlbums = [...taste.ratings.map((entry) => entry.album), ...taste.favoriteAlbums];
  const knownIds = new Set(knownAlbums.map((album) => album.id));
  const usedTitles = new Set(knownAlbums.flatMap(titleKeys));

  const ranked = candidates
    .filter((album) => !knownIds.has(album.id))
    .map((album) => {
      const artistScore = average(album.artists.map((artist) => getAffinity(artists, artist.id)));
      const genreScore = average(
        [...new Set(album.artists.flatMap((artist) => artist.genres))].map((genre) =>
          getAffinity(genres, genre),
        ),
      );
      const personal = artistScore * ARTIST_WEIGHT + genreScore * GENRE_WEIGHT;
      const score =
        personal + communityScore(album) * COMMUNITY_WEIGHT + (TYPE_BONUS[album.type] ?? 0);
      return { album, personal, score };
    })
    .filter((entry) => entry.personal > 0)
    .toSorted(
      (a, b) =>
        b.score - a.score ||
        (b.album.releaseDate?.getTime() ?? 0) - (a.album.releaseDate?.getTime() ?? 0),
    );

  const picksPerArtist = new Map<string, number>();
  const picks: Recommendation<T>[] = [];

  for (const { album, score } of ranked) {
    if (picks.length >= limit) break;

    const keys = titleKeys(album);
    const isRepeat = keys.some((key) => usedTitles.has(key));
    const artistIsFull = album.artists.some(
      (artist) => (picksPerArtist.get(artist.id) ?? 0) >= MAX_PER_ARTIST,
    );
    if (isRepeat || artistIsFull) continue;

    for (const key of keys) usedTitles.add(key);
    for (const artist of album.artists) {
      picksPerArtist.set(artist.id, (picksPerArtist.get(artist.id) ?? 0) + 1);
    }
    picks.push({ album, score, reason: explain(album, taste, genres) });
  }

  return picks;
}
