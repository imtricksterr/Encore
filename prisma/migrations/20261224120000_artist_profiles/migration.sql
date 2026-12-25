CREATE TYPE "DatePrecision" AS ENUM ('YEAR', 'MONTH', 'DAY');

ALTER TABLE "Artist" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "bioUrl" TEXT,
ADD COLUMN     "genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "origin" TEXT,
ADD COLUMN     "syncedAt" TIMESTAMP(3);

ALTER TABLE "Album" ADD COLUMN     "datePrecision" "DatePrecision" NOT NULL DEFAULT 'DAY';

