# Load and spike test

**Goal:** find out how many visitors Encore can handle, fix the slowest part, and measure the improvement.

**Tool:** [k6](https://k6.io)

- **Load test:** traffic rises steadily and stays there.
- **Spike test:** traffic jumps suddenly, then drops.

## Safety

- Never run this against `production`. Use a separate Neon branch.
- Test a production build (`npm run build`, then `npm start`). The dev server is much slower and gives misleading results.
- Request pages only, not images. Cover images come from other people's servers.
- Never send requests through Discover. Each one costs money.
- Check Neon's plan limits first, since heavy traffic uses compute time.

## Steps

- [ ] Write a guess: which page slows down first at 500 visitors, and why?
- [ ] Set a target, such as 95% of requests finishing under 500 ms with fewer than 1% failing
- [ ] Start with 10 visitors on one page
- [ ] Compare `/artists`, an album page, a profile, and `/people`
- [ ] Raise the load until the target is missed
- [ ] Run a spike test
- [ ] Find the cause, change **one** thing, and run the same test again

## Hints

- Which pages use `"use cache"`, and which ask the database every time?
- The signed-in homepage does more work than the signed-out one. How would k6 visit as a signed-in user?
- Trending counts recent rows in `Review`. Look at that table's indexes in `prisma/schema.prisma`. Would they help with 100,000 reviews?
- How many database connections can the app open at once? Start with `src/lib/prisma.ts`.
- Postgres has `EXPLAIN ANALYZE`, which shows how a query runs and whether it uses an index.
- If k6 and the app run on the same computer, they compete for the same resources.

## Results

| Date | Test | Visitors | 95% finished under | Failed | What changed |
| ---- | ---- | -------- | ------------------ | ------ | ------------ |
|      |      |          |                    |        |              |

## Done when

I can say: "It handled X visitors, the bottleneck was Y, I changed Z, and it then handled W."
