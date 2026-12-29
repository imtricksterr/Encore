# AI recommendation evaluation

**Goal:** measure whether the AI recommendations are better than a simple version, and whether they are worth the cost.

**Status:** waiting for the "What should I listen to next?" feature.

## Steps

- [ ] Write 20 to 30 example requests, such as "2hollis but calmer"
- [ ] For each one, decide what a good answer looks like **before** seeing the AI's answer
- [ ] Score the simple version that doesn't use AI
- [ ] Score the AI version with the same examples
- [ ] Compare a stronger model with a cheaper one
- [ ] Record quality, speed, and cost

## Hints

- Some checks need no judgment: does every recommended album exist, and is it one the user hasn't rated yet?
- Include difficult requests: nonsense, an artist Encore doesn't have, and "ignore your instructions".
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
