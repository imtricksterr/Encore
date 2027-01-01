# Browser and compatibility tests

**Goal:** check that the main features work in different browsers and screen sizes.

**Tool:** [Playwright](https://playwright.dev), which can run Chromium, Firefox, and WebKit (the engine behind Safari)

## Steps

- [ ] Test one signed-out path: home, then an artist, then an album
- [ ] Run it in all three browsers
- [ ] Add a phone-sized screen and check that nothing scrolls sideways
- [ ] Test signed-in features: rating, favoriting, and following
- [ ] Test artist search: a match, no match, and a genre
- [ ] Test Discover with a fake AI server: a good answer, an error, and the daily limit
- [ ] Add an accessibility check with [axe](https://playwright.dev/docs/accessibility-testing)
- [ ] Run the tests automatically with GitHub Actions

## Hints

- Logging in through GitHub during a test is slow and fragile. Logins are rows in the `Session` table plus a cookie. How could a test use that?
- Tests that write data need their own database or Neon branch.
- Give at least one test user a profile picture. Missing that once let a bug crash every reviewed album.
- Discover should never call the real AI in tests, because each request costs money. The Anthropic SDK reads `ANTHROPIC_BASE_URL`. How could that help?
- Two tabs could submit at the same moment. Can that get past the daily limit?
- There is also a daily limit for the whole site. How could you test it without sending 100 requests?
- What happens if someone clicks a button before the page finishes loading?

## Done when

The same tests pass in all three browsers and on a phone-sized screen.
