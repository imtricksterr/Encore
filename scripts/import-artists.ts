import "dotenv/config";
import { importArtist } from "@/lib/import-artist";
import { prisma } from "@/lib/prisma";
import { ARTISTS } from "./artist-list";

async function getMbids(args: string[]) {
  const requested = args.filter((arg) => arg !== "--new");
  const mbids = requested.length > 0 ? requested : Object.values(ARTISTS);
  if (!args.includes("--new")) return mbids;

  const imported = await prisma.artist.findMany({
    where: { musicbrainzId: { in: mbids }, syncedAt: { not: null } },
    select: { musicbrainzId: true },
  });
  const importedIds = new Set(imported.map((artist) => artist.musicbrainzId));
  return mbids.filter((mbid) => !importedIds.has(mbid));
}

async function main() {
  const mbids = await getMbids(process.argv.slice(2));
  if (mbids.length === 0) console.log("Every artist is already imported.");

  for (const [index, mbid] of mbids.entries()) {
    console.log(`[${index + 1}/${mbids.length}] Importing ${mbid}, this can take up to a minute...`);
    try {
      const { name, albums, hasImage, hasBio } = await importArtist(mbid);
      console.log(`${name}: ${albums} releases, photo: ${hasImage}, bio: ${hasBio}`);
    } catch (error) {
      console.error(`Could not import ${mbid}:`, error);
      process.exitCode = 1;
    }
  }
}

main().finally(() => prisma.$disconnect());
