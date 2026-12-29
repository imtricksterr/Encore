# Unit tests

**Goal:** check small pieces of logic quickly, without a database or browser.

**Tool:** [Vitest](https://vitest.dev)

## Steps

- [ ] Install Vitest and add a `test` script to `package.json`
- [ ] Make the `@/` import shortcut work in tests
- [ ] Test `formatDuration` and `formatDate` in `src/lib/format.ts` as a warm-up
- [ ] Test `pickTracks` in `src/lib/import-artist.ts`
- [ ] Test the average rating math in `getAlbumRatings` in `src/lib/albums.ts`
- [ ] Test `recommendAlbums` in `src/lib/recommend.ts`
- [ ] Test `mentions` and `buildShortlist` in `src/lib/shortlist.ts`
- [ ] Test `toSearchText` in `src/lib/search-text.ts`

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

**`recommendAlbums`**
- It needs no database: it takes a list of albums and one person's taste, and returns picks.
- What should someone with no ratings or favorites get?
- What should someone who has only given 1-star ratings get?
- If a single and an album share a title, which one should show?
- How would you prove that one artist can't fill the whole list?

**`mentions` and `buildShortlist`**
- "ag cook" should match A. G. Cook. Should "ghosting" match Ghost?
- If someone asks for metal but only rates hyperpop, which artists should come first?

**`toSearchText`**
- What should "A. G. Cook", "BEYONCÉ", and "!!!" turn into?

## Done when

`npm test` passes, and breaking the code on purpose makes a test fail.
