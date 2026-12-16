# michaelkoo.dev

Michael Koo's site and writing, built with [Astro](https://astro.build). The design language, Aperture, is described in [DESIGN.md](DESIGN.md).

## Run it

Needs Node 22.23 or later (see `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:4321, drafts included
npm run build    # type-checks, then builds the static site into dist/
npm run preview  # serves dist/
```

## Where things live

| Path                              | What                                                                                                                                                 |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/data/*.json`                 | Everything editable besides posts, one file per subject (below). Checked at build time by `src/lib/data.ts`.                                         |
| `design/tokens.json`              | Colours for all four schemes, type and spacing. `src/lib/theme.ts` turns it into CSS, so the site, DESIGN.md and the design system share one source. |
| `src/content/writing/`            | Posts, one `.md` or `.mdx` file each.                                                                                                                |
| `src/pages/`                      | Routes: `/`, `/about`, `/writing`, `/writing/<post>`, `/contact`, `/rss.xml` (when on), 404.                                                         |
| `src/components/`, `src/layouts/` | Hero, Room, EntryList, post layout and MDX pieces.                                                                                                   |
| `src/scripts/hero.ts`             | The Dijkstra animation.                                                                                                                              |

## Writing a post

Create `src/content/writing/<slug>.md` (or `.mdx` to use components):

```md
---
title: What a checkout page taught me about idempotency
description: One sentence under the title and in lists. Essays only.
date: 2026-11-24
kind: essay # or note
draft: true # visible in npm run dev and Netlify deploy previews; left out of the live site and RSS
---
```

- `## Headings` and `### sub-headings` become the contents column on essays.
- Name a code block's file with `title`: ` ```ts title="orders.ts" `.
- In `.mdx`, these are available without importing:
  - `<Ref n={1} />` in a sentence, and `<Sidenote n={1}>…</Sidenote>` after its paragraph.
  - `<Figure caption="…" wide>…</Figure>` for diagrams and images.
  - `<Pull quiet="the muted half.">The ink half.</Pull>`, at most once per essay.
- `src/components/diagrams/Sequence.astro` draws sequence diagrams; see the idempotency draft for an example.
- A ` ```mermaid ` block, in `.md` or `.mdx`, is drawn as a diagram in the Aperture colours and redrawn at the day/night switch (`src/scripts/diagrams.ts`; see the `satisfies` note). Add `class <nodeId> accent` to light the one node that matters. Mermaid loads only on pages that have a diagram. Use it for quick flows and sequences; draw the diagram an essay hangs on with `Sequence` or a `<Figure>`.

## Content model

Each fact lives in one file, so it's edited in one place. The CMS shows the same files under Site.

| File                          | Holds                                                                                         | Shown                                                         |
| ----------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `src/data/profile.json`       | Name, tagline, description (blank = tagline), links                                           | Hero, About intro, page titles, search previews, every footer |
| `src/data/about.json`         | About page sections                                                                           | About page; the first section also opens the home page        |
| `src/data/work.json`          | Projects                                                                                      | Work section on the home page                                 |
| `src/data/pages.json`         | Writing page intro and description; Contact heading, intro and replies                        | Writing page and RSS; Contact page and the closing wall       |
| `src/data/settings.json`      | Site URL, light, contact form, newsletter, comments, analytics, Writing switches, hero tuning | How the site behaves                                          |
| `src/content/writing/*.md(x)` | Posts                                                                                         | Writing                                                       |

## Editing in the browser

[Sveltia CMS](https://github.com/sveltia/sveltia-cms) runs at `/admin/` and edits posts and the files in `src/data/`. On the live site, saving commits to `main` and Netlify rebuilds it. On a deploy preview, the editor works on that pull request's branch instead, and each save rebuilds the preview.

- **Sign in:** either set up GitHub sign-in in Netlify once (below), or choose "Sign in with token" and paste a GitHub [fine-grained token](https://github.com/settings/personal-access-tokens/new) limited to this repository with Contents read and write.
- **On your own machine:** run `npm run dev`, open `http://localhost:4321/admin/index.html` in Chrome or Edge, and choose "Work with Local Repository". Edits are saved to your files; commit them as usual.
- **Collections:** "Posts" (`.md`) has the rich text editor; "Posts (MDX)" edits the source directly so components stay intact; "Site" has one entry per file in `src/data/` (Profile, About, Work, Page text, Settings), as in the table above.
- **New posts start as drafts.** Turn Draft off to publish. The home page's Writing section and the nav link appear once 3 posts are published (Site › Settings › Writing); until then each post still has its own shareable URL. The RSS feed is off until you turn on Site › Settings › Writing › RSS feed.
- **Images** uploaded in the editor go to `public/images/writing/`.
- `src/cms/config.yml` (served at `/admin/config.yml` by `src/pages/admin/config.yml.ts`, which adds the preview branch) mirrors `src/content.config.ts` and `src/lib/data.ts`; change them together. To update Sveltia, change the version in `public/admin/index.html`.

GitHub sign-in through Netlify, once:

1. On GitHub, create an OAuth app (Settings › Developer settings › OAuth Apps) with the callback URL `https://api.netlify.com/auth/done`, or reuse the one made for the Penn Dental site (same callback URL), then generate a client secret.
2. In Netlify, open this site's Site configuration › Access & security › OAuth, install the GitHub provider, and paste the app's client ID and secret.
3. Open `/admin/` and choose "Sign in with GitHub". `site_domain` in `src/cms/config.yml` makes this work on deploy previews too.

## Changing the look

- **Themes:** set `theme.day` and `theme.night` in `src/data/settings.json` to `concrete` or `espresso`. `nightFrom` and `dayFrom` set when night starts and ends in the visitor's local time.
- **Hero lines and timing:** every number under `hero` in the same file. Timings are in milliseconds, alphas between 0 and 1.
- **Colours:** edit `design/tokens.json` and the matching table in DESIGN.md together.

## Analytics

Google Analytics 4, ID in `src/data/settings.json` (`analytics.gtagId`).

- **Only the live site reports.** Deploy previews, `*.netlify.app` and localhost send nothing.
- **Your own visits:** open `https://michaelkoo.dev/?me=1` once in each browser you use, phone included. That browser then sends `traffic_type=internal`, which GA4's built-in "Internal Traffic" data filter matches. `/?me=0` removes the mark. Clearing site data or a private window drops it.
- **Bots:** GA4 drops known bots and spiders on its own, and most crawlers don't run the script at all. Use engaged sessions (10 seconds or more, 2+ pages, or a key event) as the measure of real readers.
- **Events:** `contact_sent` when the contact form goes through and `hero_move` the first time a visitor clicks the hero (`src/lib/track.ts`). GA4's enhanced measurement adds outbound clicks and 90% scroll on its own.

## Deploying

`netlify.toml` builds with `npm run build` and publishes `dist/`. The site is fully static.
