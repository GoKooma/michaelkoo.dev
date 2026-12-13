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

| Path                              | What                                                                                                                                                            |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/settings/site.json`          | Name, tagline, day/night themes, hero animation numbers, links, contact form, newsletter and comments switches. Checked at build time by `src/lib/settings.ts`. |
| `design/tokens.json`              | Colours for all four schemes, type and spacing. `src/lib/theme.ts` turns it into CSS, so the site, DESIGN.md and the design system share one source.            |
| `src/content/writing/`            | Posts, one `.md` or `.mdx` file each.                                                                                                                           |
| `src/data/work.json`              | Projects in the Work room.                                                                                                                                      |
| `src/pages/`                      | Routes: `/`, `/about`, `/writing`, `/writing/<post>`, `/contact`, `/rss.xml`, 404.                                                                              |
| `src/components/`, `src/layouts/` | Hero, Room, EntryList, post layout and MDX pieces.                                                                                                              |
| `src/scripts/hero.ts`             | The Dijkstra animation.                                                                                                                                         |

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

## Changing the look

- **Themes:** set `theme.day` and `theme.night` in `src/settings/site.json` to `concrete` or `espresso`. `nightFrom` and `dayFrom` set when night starts and ends in the visitor's local time.
- **Hero lines and timing:** every number under `hero` in the same file. Timings are in milliseconds, alphas between 0 and 1.
- **Colours:** edit `design/tokens.json` and the matching table in DESIGN.md together.

## Deploying

`netlify.toml` builds with `npm run build` and publishes `dist/`. The site is fully static.
