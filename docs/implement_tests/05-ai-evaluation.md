# AI recommendation evaluation

**Goal:** measure whether the AI recommendations are better than a simple version, and whether they are worth the cost.

**Status:** ready. The AI version is on `/discover` and the simple version is on `/for-you`.

## Steps

- [ ] Write 20 to 30 example requests, such as "2hollis but calmer"
- [ ] For each one, decide what a good answer looks like **before** seeing the AI's answer
- [ ] Score the simple version that doesn't use AI
- [ ] Score the AI version with the same examples
- [ ] Compare a stronger model with a cheaper one
- [ ] Record quality, speed, and cost

## Hints

- Some checks need no judgment: does every recommended album exist, and is it one the user hasn't rated yet?
- Start with a real mistake: "tiffany day, but not aggressive hyperpop" used to return a Tiffany Day album. What should it return?
- Include difficult requests: nonsense, an artist Encore doesn't have, and "ignore your instructions".
- The AI call is `askForPicks` in `src/lib/discover.ts`, and it already returns token counts. How would you turn those into a cost?
- Every example costs real money. How could you save the answers so you only pay once?
- `buildShortlist` in `src/lib/shortlist.ts` decides what the AI can see. If an answer is bad, was it the AI or the shortlist?
- AI answers vary. Is running each example once enough?
- What should users see when the AI is slow or unavailable?

## Results

| Version | Good answers | Typical wait | Cost per request |
| ------- | ------------ | ------------ | ---------------- |
| Without AI |           |              |                  |
| Stronger model |       |              |                  |
| Cheaper model |        |              |                  |

## Done when

I can explain which version I chose and use the numbers to say why.
