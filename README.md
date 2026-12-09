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

## Add a song

1. Create a `.txt` file in `songs/`:

   | line | content                            |
   |------|------------------------------------|
   | 1    | Title                              |
   | 2    | Melody (optional, leave blank)     |
   | 3    | Lyrics by (optional, leave blank)  |
   | 4+   | Lyrics. Blank lines separate verses |

2. (Optional) Add the file name, without `.txt`, to a category in `songs/categories.json`.
   Songs that aren't listed show up under **Classics**.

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
