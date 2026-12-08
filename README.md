# encore

Letterboxd, but for music. Log the albums you listen to, rate and review them, keep a listening diary, make lists, and follow friends.

## Stack

| Layer      | Tech                                                                                                                             |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Framework  | [Next.js](https://nextjs.org) (App Router) + React + TypeScript                                                                  |
| Styling    | [Tailwind CSS](https://tailwindcss.com)                                                                                          |
| Database   | PostgreSQL (via Neon)                                                                                                            |
| ORM        | [Prisma](https://www.prisma.io) with the `pg` driver adapter                                                                     |
| Auth       | [Auth.js](https://authjs.dev) (NextAuth v5), GitHub OAuth to start                                                               |
| Music data | [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) + [Cover Art Archive](https://coverartarchive.org) (free, no API key) |
| Validation | [Zod](https://zod.dev)                                                                                                           |

## Getting started

Prerequisites: Node.js 20+, Neon.

```bash
npm install                 # also generates the Prisma client
cp .env.example .env        # then fill in the values
npx auth secret             # writes AUTH_SECRET to .env.local
npm run db:migrate          # create tables (name the first migration "init")
npm run dev                 # http://localhost:3000
```

For GitHub sign-in, create an OAuth app at <https://github.com/settings/developers> with callback URL `http://localhost:3000/api/auth/callback/github` and put the ID/secret in `.env`.

## Scripts

| Script                      | What it does                                |
| --------------------------- | ------------------------------------------- |
| `npm run dev`               | Start the dev server                        |
| `npm run build`             | Production build                            |
| `npm run lint`              | ESLint                                      |
| `npm run typecheck`         | Generate route types and run `tsc`          |
| `npm run db:up` / `db:down` | Start / stop the Postgres container         |
| `npm run db:migrate`        | Apply schema changes and create a migration |
| `npm run db:studio`         | Browse the database in Prisma Studio        |

## Project layout

```
prisma/schema.prisma        Data model (users, albums, reviews, diary, lists, follows)
prisma.config.ts            Prisma CLI config (reads DATABASE_URL)
src/app/                    Routes (App Router)
src/app/api/auth/           Auth.js route handler
src/auth.ts                 Auth.js config
src/lib/prisma.ts           Shared Prisma client
src/lib/musicbrainz.ts      Album search + cover art helpers
src/generated/prisma/       Generated Prisma client (git-ignored)
```

## Data model overview

- **Album / Artist / Track**: catalog cached from MusicBrainz (keyed by MBID).
- **Review**: one per user per album; half-star `rating` (1–10), text, "liked".
- **ListenLog**: diary entries, many per album (relistens).
- **List / ListItem**: user-curated, optionally ranked lists.
- **Follow / ReviewLike**: social graph and likes.
