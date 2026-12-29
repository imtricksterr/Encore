import type { AlbumType, DatePrecision } from "@/generated/prisma/enums";
import { fetchArtistBio, fetchArtistImage } from "@/lib/artist-profile";
import {
  fetchArtist,
  fetchCoverUrls,
  fetchDiscography,
  fetchReleases,
  type MbRelease,
  type MbReleaseGroup,
} from "@/lib/musicbrainz";
import { prisma } from "@/lib/prisma";

const GENRE_LIMIT = 5;
const SAVE_BATCH_SIZE = 5;

function toAlbumType(releaseGroup: MbReleaseGroup): AlbumType {
  const secondary = releaseGroup["secondary-types"];
  if (secondary.includes("Live")) return "LIVE";
  if (secondary.includes("Compilation")) return "COMPILATION";
  if (secondary.some((type) => type !== "Mixtape/Street" && type !== "Soundtrack")) return "OTHER";

  switch (releaseGroup["primary-type"]) {
    case "Album":
      return "ALBUM";
    case "EP":
      return "EP";
    case "Single":
      return "SINGLE";
    default:
      return "OTHER";
  }
}

function toReleaseDate(value: string | null | undefined): {
  releaseDate: Date | null;
  datePrecision: DatePrecision;
} {
  const match = value?.match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  if (!match) return { releaseDate: null, datePrecision: "DAY" };

  const [, year, month, day] = match;
  return {
    releaseDate: new Date(`${year}-${month ?? "01"}-${day ?? "01"}T00:00:00Z`),
    datePrecision: day ? "DAY" : month ? "MONTH" : "YEAR",
  };
}

function getTracks(release: MbRelease) {
  return release.media.flatMap((medium) => medium.tracks);
}

function releaseSortDate(release: MbRelease) {
  return release.date ? release.date.padEnd(10, "-99") : "9999";
}

function pickTracks(releases: MbRelease[], releaseGroupId: string) {
  const candidates = releases.filter(
    (release) => release["release-group"].id === releaseGroupId && getTracks(release).length > 0,
  );
  const official = candidates.filter((release) => release.status === "Official");
  const editions = official.length > 0 ? official : candidates;

  const editionsWithSameLength = (release: MbRelease) =>
    editions.filter((other) => getTracks(other).length === getTracks(release).length).length;

  const [best] = editions.toSorted(
    (a, b) =>
      editionsWithSameLength(b) - editionsWithSameLength(a) ||
      releaseSortDate(a).localeCompare(releaseSortDate(b)) ||
      getTracks(b).length - getTracks(a).length,
  );
  return best ? getTracks(best) : [];
}

export async function importArtist(mbid: string) {
  const source = await fetchArtist(mbid);
  const releaseGroups = await fetchDiscography(source.id);
  const releases = await fetchReleases(source.id);
  const coverUrls = await fetchCoverUrls(releaseGroups.map((releaseGroup) => releaseGroup.id));
  const links = source.relations.map((relation) => relation.url.resource);
  const [imageUrl, bio] = await Promise.all([
    fetchArtistImage(links),
    fetchArtistBio(source.id, links),
  ]);

  const details = {
    name: source.name,
    sortName: source["sort-name"],
    origin: source["begin-area"]?.name ?? source.area?.name ?? null,
    genres: source.genres
      .toSorted((a, b) => b.count - a.count)
      .slice(0, GENRE_LIMIT)
      .map((genre) => genre.name),
    ...(imageUrl && { imageUrl }),
    ...(bio && { bio: bio.text, bioUrl: bio.url }),
  };

  const artist = await prisma.artist.upsert({
    where: { musicbrainzId: source.id },
    create: { musicbrainzId: source.id, ...details },
    update: details,
  });

  const saveAlbum = async (releaseGroup: MbReleaseGroup) => {
    const album = {
      title: releaseGroup.title,
      type: toAlbumType(releaseGroup),
      coverUrl: coverUrls.get(releaseGroup.id) ?? null,
      ...toReleaseDate(releaseGroup["first-release-date"]),
    };
    const credit = releaseGroup["artist-credit"].findIndex((entry) => entry.artist.id === source.id);
    const position = Math.max(credit, 0);

    const { id: albumId } = await prisma.album.upsert({
      where: { musicbrainzId: releaseGroup.id },
      create: { musicbrainzId: releaseGroup.id, ...album },
      update: album,
    });
    await prisma.albumArtist.upsert({
      where: { albumId_artistId: { albumId, artistId: artist.id } },
      create: { albumId, artistId: artist.id, position },
      update: { position },
    });

    const tracks = pickTracks(releases, releaseGroup.id);
    if (tracks.length === 0) return;

    await prisma.$transaction([
      prisma.track.deleteMany({ where: { albumId } }),
      prisma.track.createMany({
        data: tracks.map((track, index) => ({
          musicbrainzId: track.id,
          albumId,
          title: track.title,
          number: index + 1,
          durationMs: track.length ?? null,
        })),
      }),
    ]);
  };

  for (let start = 0; start < releaseGroups.length; start += SAVE_BATCH_SIZE) {
    await Promise.all(releaseGroups.slice(start, start + SAVE_BATCH_SIZE).map(saveAlbum));
  }

  await prisma.artist.update({ where: { id: artist.id }, data: { syncedAt: new Date() } });

  return { name: source.name, albums: releaseGroups.length, hasImage: !!imageUrl, hasBio: !!bio };
}
