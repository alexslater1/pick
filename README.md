# Pick

The guitar songs I'm learning, sorted by tuning, so I can pick one to play with the guitar in hand and go straight to its tutorial.

The site is at [alexslater1.github.io/pick](https://alexslater1.github.io/pick/). There are no songs in it so far, so this shows made-up ones:

![A list of songs with the starred ones first, each with a blank square for its cover, its artist, tuning and capo. One has its notes and tab open](docs/song-list.png)

## Pick a song

- The tabs show all the songs, the starred ones, or the ones at each stage. Starred songs come first in every tab.
- Choosing a tuning hides everything else, in every tab, until it's set back to **Any** or the app is closed. Choosing a style, such as fingerpicking, works the same way, and the two can be used together.
- **Search** finds part of a title or artist in the current tab, whatever the capitals, accents or punctuation. It works alongside the tuning and style.
- Choosing a song opens its tutorial.
- **Notes and tab**, under a song that has some, opens what I've written about playing it, such as the fingering. Long tab scrolls sideways.
- Album covers come from the [Cover Art Archive](https://coverartarchive.org/). A song without one, like these made-up ones, has a blank square.

## Add a song

Once I'm logged in, **Add song** opens a form. Only the title is needed. A song can have any of four style tags: strumming, barre chords, fingerpicking and riffs. If a song already has the link, the app shows that song instead, ready to edit, and different links to the same YouTube video count as one.

**Notes** is for fingering and strumming patterns. Spaces and line breaks are kept. Anyone can read them.

**Add tab** opens six strings to fill in, named after the song's tuning. Choosing a place on a string and then a fret puts it there and moves on to the next step. With a keyboard, I type the fret and move with the arrows. There are buttons for hammer-ons, pull-offs, slides, bends, muted strings and bar lines, and a song can have several tabs, each with a name such as "Intro".

Tab is saved as ordinary text at the end of the notes. Tab pasted into **Notes** from somewhere else is kept as it is, and stays there to edit as text.

If a tuning isn't in the menu, **Add a tuning** asks for its name and its six notes, low to high. It's then chosen for the song, and is there to pick from everywhere else.

### From YouTube

On an Android phone, Pick can appear in YouTube's Share menu once it's installed:

1. Open the site in Chrome, then choose **Add to Home screen** and **Install** from its menu.
2. In YouTube, open a video, press **Share** and choose **Pick**. It may be behind **More**.

The form opens with the link filled in, and the song and artist suggested from the video's title. If I'm logged out, it asks me to log in first and keeps the link.

Pasting a YouTube link into the form suggests them too. Titles vary a lot, so the suggestions need checking. The artist is left empty when the title doesn't seem to name one, and anything I've typed is never replaced.

When a title gives two names, the app asks [MusicBrainz](https://musicbrainz.org/), a public music catalogue, which one is the artist. The answer can take a few seconds, as it's often busy, but the song can be saved without waiting.

### Album covers

Once a song with an artist is saved, the app asks MusicBrainz for the artist's earliest studio album with that song on it, and shows its cover when it's found. That can take a few seconds too, and not every song has one. If none turns up, or the app is closed first, **Find cover** on the song's edit page looks again. Only the cover's address is saved, so visitors never search MusicBrainz.

## Change a song

Once I'm logged in, each song in the list has a menu for its stage and a star to keep it at the top. Both save straight away. If one can't be saved, the song goes back to how it was and a message says so.

**Edit**, beside them, opens the same form with everything filled in. Changing the title or artist looks for a new cover. **Delete song** is at the bottom, and asks first.

## Keep a copy

Once I'm logged in, **Export all songs and tunings**, below the list, downloads everything as one dated JSON file, whatever the list is showing. It's read fresh from the database, with every field. A song's `tuning_id` is the `id` of its tuning in the same file. If any of it can't be read, there's a message instead of a file with songs missing.

## Accounts

Without logging in, the site shows my songs, read-only. Anyone can create an account from "Log in" in the top bar, and then has songs and tunings of their own. The same account works in [Relistened](https://github.com/alexslater1/relistened), [Lineup](https://github.com/alexslater1/lineup) and [Statify](https://github.com/alexslater1/statify).

- Everyone has a public page at `?user=` and their username, which their name in the top bar links to. It's read-only for everyone else.
- Email addresses aren't shown or checked, and a forgotten password can't be reset by email.
- Logging out only affects the device it's done on.

## Run it yourself

It needs [Node.js](https://nodejs.org/) 24, the version in `.nvmrc`.

```
npm install    # once
npm run dev    # then open http://localhost:5173
```

The site also needs a database to read from. Set up the local one below, then copy `.env.example` to `.env` and fill it in. `npx supabase status` shows the address (the API URL) and the publishable key.

| Command | What it does |
|---|---|
| `npm test` | Runs the tests with Vitest |
| `npm run lint` | Runs ESLint and checks formatting with Prettier |
| `npm run format` | Formats the code with Prettier |
| `npm run typecheck` | Checks the TypeScript types |
| `npm run build` | Checks types and builds the site into `dist/` |

### Local database

Songs and tunings are kept in a Postgres database on [Supabase](https://supabase.com/). You can run a copy with made-up songs. It needs [Docker](https://docs.docker.com/get-started/get-docker/).

```
npx supabase start    # the first time downloads a few images
npm run db:migrate    # makes the tables and adds the tunings
npm run db:seed       # adds the made-up songs and an account
npx supabase stop     # when you're done
```

The made-up account is `owner@example.com`, with the password `password`. It only exists in the local database.

The tables are in `db/migrations/`. They include the accounts that the other apps share. Anyone can read the songs, tunings and people's names, but people can only change their own songs and tunings. `db/access.test.ts` checks that with `npm test`, which doesn't need Docker.

## Publishing

Every push to `main` that passes the checks is published to GitHub Pages by `.github/workflows/ci.yml`.
