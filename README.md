# The Majumdar Songbook

Lyrics for family holiday sing-alongs. It's a mobile-first static site built with [Astro](https://astro.build) and hosted on GitHub Pages.

**Live:** https://maju6406.github.io/majumdar-songbook/

## Features

- Search songs and filter them by category
- Install it to your home screen. It works offline once it's loaded.
- Change the lyric text size
- Use light, dark, or system theme
- Keeps your screen on while a song is open
- Share a song with your phone's share sheet
- **Hear the melody** opens a hand-picked YouTube video
- **Sheet music** opens a PDF or its download page when available
- A hidden sleigh game for bored carolers. Hint: hold the snowflake.

Video (film strip) and sheet music (music note) icons stay in the upper-right toolbar while you scroll.

## Add a song

Create `songs/<song-title>.md`, for example `songs/jingle-bells.md`:

```md
---
title: "Jingle Bells"
category: Traditional
video: "https://www.youtube.com/watch?v=..."
aliases: ["One Horse Open Sleigh"]
---

Dashing through the snow
In a one-horse open sleigh

Jingle bells, jingle bells
Jingle all the way
```

| field      | required | notes |
|------------|----------|-------|
| `title`    | yes      | Also sets the URL: `/songs/jingle-bells/` |
| `category` | no       | `Carols`, `Traditional`, `Classics` (default), `Pop`, `Novelty`, `Hanukkah` |
| `video`    | no       | Hand-picked YouTube link for **Hear the melody**. The button only appears when this is set. |
| `sheetMusic` | no     | HTTPS link to a free score PDF or the page that offers it. Omit when no free score is available. |
| `aliases`  | no       | Other names people might search for |
| `melody`, `lyricsBy` | no | Shown under the title |

Blank lines separate verses. The build fails with a clear message if a field is invalid.

## Develop

Requires Node 22.23.4+ (see `.nvmrc`).

```sh
npm install
npm run dev      # http://localhost:4321/majumdar-songbook/
npm run build    # outputs to dist/
npm run preview
```

Every push to `master` deploys automatically through `.github/workflows/deploy.yml`.
One-time setup: **Settings → Pages → Source: GitHub Actions**.
