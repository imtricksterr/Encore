# Unit tests

**Goal:** check small pieces of logic quickly, without a database or browser.

**Tool:** [Vitest](https://vitest.dev)

## Steps

- [ ] Install Vitest and add a `test` script to `package.json`
- [ ] Make the `@/` import shortcut work in tests
- [ ] Test `formatDuration` and `formatDate` in `src/lib/format.ts` as a warm-up
- [ ] Test `pickTracks` in `src/lib/import-artist.ts`
- [ ] Test the average rating math in `getAlbumRatings` in `src/lib/albums.ts`

## Hints

**`formatDuration`**
- What should 59,999 milliseconds show? What about exactly one hour?

**`pickTracks`**
- It isn't exported yet.
- It once picked a 3-song edition of Pirouette over two 16-song editions. What is the smallest fake list that would have caught that?
- What should happen with one 12-song and one 18-song edition?
- What if no edition is official?

**Average rating**
- The math is mixed in with a database call. How could it become its own function?
- What should an album with no ratings return?

## Done when

`npm test` passes, and breaking the code on purpose makes a test fail.
