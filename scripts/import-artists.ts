import "dotenv/config";
import { importArtist } from "@/lib/import-artist";
import { prisma } from "@/lib/prisma";

const SAMPLE_ARTISTS = [
  "c9e3089c-a7bc-4df5-80f9-9161eaa74a02",
  "6897b46a-9236-4480-9ed7-300f6b85d62f",
  "8bd5a8fb-4c25-401d-a597-2c24affdd5c5",
  "6c2a79b8-2b5c-4c2d-b495-6a446811bf9d",
  "9f74361f-d70b-42be-aa61-7fdeb8eeddba",
];

async function main() {
  const requested = process.argv.slice(2);
  const mbids = requested.length > 0 ? requested : SAMPLE_ARTISTS;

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
