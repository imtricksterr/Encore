# Fake user script

**Goal:** fill the `develop` database with about 20 fake users who have ratings, favorites, and follows, and be able to remove them cleanly.

**Tool:** [Faker](https://fakerjs.dev), installed with `npm install -D @faker-js/faker`

**Files:** `scripts/seed-users.ts` and `scripts/remove-fake-users.ts`. Use `scripts/import-artists.ts` as a pattern.

## Steps

- [ ] Add `db:seed` and `db:unseed` to `package.json`, run with `tsx`
- [ ] Stop the script unless `NEON_BRANCH` is `develop`
- [ ] Create the users
- [ ] Give each user ratings on real albums
- [ ] Add favorites and follows
- [ ] Write the remove script

## Hints

- Keep `import "dotenv/config"` as the first line.
- Give every fake email the same made-up ending, such as `@fake.encore.test`, so the remove script can find them.
- Look at `onDelete: Cascade` in `prisma/schema.prisma`. How much does the remove script really need to delete?
- Ratings are stored as 1 to 10, not 1 to 5.
- A user can review an album only once. Look up `createMany` and `skipDuplicates`.
- The database allows users to follow themselves and rate unreleased albums. The script has to prevent both.
- Leave `image` empty. Pictures from sites missing from `next.config.ts` crash the page.
- Spread out `createdAt` so the feed doesn't show one date.
- Trending only counts the last 30 days. How would you make some albums trend and others not?
- Completely random ratings give the AI feature no tastes to find. How could one user clearly be a 2hollis fan and another a Malcolm Todd fan?

## Done when

- Trending on the homepage shows more than my own activity
- The homepage feed fills up after following a few fake users
- Running the seed script twice doesn't fail
- The remove script deletes every fake user and leaves my account alone
