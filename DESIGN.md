# Aperture — design guide

> Token values live in [`design/tokens.json`](design/tokens.json). Change a value there and here together.

Aperture is the design language of michaelkoo.dev. It borrows from Tadao Ando: one material, light as the only ornament, a quiet arrival, and rooms you reveal as you move through them. Every page should feel like a cast-concrete wall that a single opening lets light into.

## Principles

- **One material.** Every page sits on `ground`. Do not add cards, panels, tinted bands or gradients. A recess (`ground-deep`) is the only second plane, and it is used for code and form fields.
- **Light is the only ornament.** Decoration comes from light falling on the wall: the formwork texture, the pool of light that follows the pointer, and the glow in the hero graph. Do not use icons as decoration, illustrations, emoji, stock photos or drop shadows.
- **A quiet arrival.** The first screen holds the site mark, three nav links, the hero opening, the name, the tagline and the HUD line. Nothing else goes above the fold.
- **Rooms, not sections.** Below the arrival, content sits in rooms. Each room has an uppercase label in columns 1–3 and its body in columns 4–12, separated by a single `line` hairline. Rooms come into the light as you scroll.
- **Restraint.** Each screen has one accent moment. Keep hover motion small: a slide of `entry-shift` or a rule that grows. If something calls for a second colour, leave it out.
- **Real content only.** Do not use filler stats, lorem ipsum or invented testimonials. Label placeholder titles as samples.

## Voice and copy

- Write in the first person, plainly and specifically. Example: "I start the day with a latte and end it, when I can, with a few rallies on a tennis court."
- Use sentence case for headings and titles. Use uppercase only for the label styles (`room-label`, `nav`, `more`, `hud`), and set uppercase through CSS, not in the source text.
- Titles say what the reader learns, e.g. "What a checkout page taught me about idempotency". Notes are a single claim, e.g. "satisfies keeps the literal type; as throws it away".
- Write dates as `2026.11.24`. Meta reads `Essay · 14 min` or `Note · 2 min`. External links end with ` ↗`.
- The closing line is short and ends with a full stop: "Say hello."
- Do not use exclamation marks or emoji. Do not write marketing adjectives such as "passionate" or "innovative".

## Colour

There are four schemes of one material: **Espresso Day**, **Concrete Night**, **Concrete Day** and **Espresso Night**. The site shows one scheme by day and one by night. The pairing is a single line in the site config:

```js
const THEME = { day: 'espresso', night: 'concrete' }; // palettes: 'concrete', 'espresso'
```

- Night runs from 19:36 to 05:36 local time, or whenever the visitor's system prefers dark. Write the scheme as `data-scheme="<palette>-<day|night>"` on `<html>`. The theme ids in `tokens.json` are the same strings.
- When the scheme changes, cross-fade background and text over `ground-shift` (1.2s).
- Without JavaScript, CSS falls back to Espresso Day, or to Concrete Night under `prefers-color-scheme: dark`.

Roles:

- `ground` is the wall and the only background.
- `ink` is for names, titles, prose and the focus outline.
- `muted` is the second voice: taglines, summaries, nav, room labels, and the second half of a statement.
- `faint` is for metadata only (dates, kinds, read times, HUD, colophon) and code comments. It reads on `ground` and `ground-deep` in every scheme.
- `accent` is the single warm note: nav hover, settled nodes, the shortest path, and the endpoint rings. In both Concrete schemes, `accent` equals `ink`. That is intended, because Concrete is monochrome.
- `line` is for 1px hairlines only. Never use it to draw a box.
- `joint`, `hole`, `joint-lit` and `hole-lit` are for the wall texture only.
- `glow` is for the canvas only. It is light, not colour, so never use it for text or fills.

Contrast on `ground` (WCAG 2), with every text pair at or above 4.5:1:

| Token | Espresso Day | Concrete Night | Concrete Day | Espresso Night |
|---|---|---|---|---|
| `ink` | 14.5 | 14.5 | 13.6 | 14.9 |
| `muted` | 9.6 | 8.5 | 7.1 | 9.4 |
| `faint` | 7.1 | 5.6 | 5.2 | 5.8 |
| `accent` | 5.8 | 14.5 | 13.6 | 8.3 |

When you add a scheme, keep `faint` at 4.5:1 or above on both `ground` and `ground-deep`, and keep `accent` at 4.5:1 or above if it is used as text.

## Type

There is one family for words: **Zen Kaku Gothic New** (Google Fonts, weights 300, 400 and 500), with the stack `sans`. The one exception is code, set in **IBM Plex Mono** (weights 400 and 500, stack `mono`) in the `code` style. Do not add another face. Do not use italics. Do not use weights above 500.

- **Display** (`name`, `post-title`, `closing`) is weight 300 with tight leading and negative tracking. Use `name` once per site, on the home arrival screen; `post-title` once per essay, on its arrival screen; and `closing` once per page.
- **Statement** sets first-person paragraphs, such as About, at a large size. The first sentence is `ink` and the rest is `muted`.
- **Text**: `entry-title` for essays and projects, `note-title` for short notes, `tagline` under the name, and `body` at 16px/1.7.
- **Labels** are uppercase with wide tracking: `room-label` and `nav` at weight 500; `more`, `meta` and `hud` at weight 400. `meta` and `hud` use tabular numerals.
- Line length: `tagline` at most 34ch, summaries at most 56ch, statements at most 30em. Balance titles with `text-wrap: balance`, and set prose with `text-wrap: pretty`.
- The display sizes are fluid. The values in `tokens.json` are the maximums, and the clamp() is in each style's usage note.

## Layout

- The grid has 12 columns. The gap is `gap-min`–`gap-max` (`clamp(12px, 2vw, 28px)`), the side margins are `gutter-min`–`gutter-max` (`clamp(20px, 6vw, 96px)`, plus any safe-area inset), and the maximum width is `wall-max`.
- **Arrival:** the height is `min(100svh, 1000px)`. The rows hold the top bar, the opening (columns 4–12, aspect 2:1), the name (columns 1–8), and the foot line (HUD on the left, "Enter" with a pulsing 1px drip on the right).
- **Room:** the vertical padding is `room-min`–`room-max` (`clamp(5rem, 13vh, 9.5rem)`), with a `line` top border. The label spans columns 1–3 and the body spans columns 4–12. Blocks inside a room are `stack` apart.
- **Order on the home page:** arrival, About, Writing, Work, closing. Post pages are described under Post pages, below.
- **Below 860px**, everything spans all 12 columns, the opening becomes 3:2, and entry rows stack with the meta moved above the title.
- **Corners:** `radius-none` everywhere. Concrete has no rounded corners.

### Post pages

Essays arrive; notes don't.

- **Essay arrival.** An essay opens on its own quiet screen, like the home page. Below the top bar, aligned to the bottom of a `min(100svh − top bar, 860px)` screen:
  - the kicker `Essay` in `nav` style, `muted`;
  - the title in `post-title`, columns 1–9;
  - the dek in `tagline`, at most 40ch;
  - a foot line under a `line` rule: date and read time in `meta` on the left, "Begin" with the drip on the right, linking to the first section.
- **Essay room.** Below the arrival, the post is one room:
  - Contents in columns 1–3, sticky 2.4rem from the top: a `room-label` heading, then the h2 and h3 titles in `faint` along a `line` rule. The section being read turns `ink` with a 1px `accent` mark.
  - Prose in columns 4–10, in `prose` at most 68ch, with `post-h2` and `post-h3` headings.
- **Note.** A note has no arrival. Its header sits in columns 4–12 (kicker `Note`, title in `note-head`), date and read time sit in columns 1–3, and the prose follows in columns 4–10.
- **Reading progress.** A fixed 1px slit in the left margin, `line` at rest, fills from the top with `accent` as you read. It is the only fixed element on a post.
- **Links in prose** carry a `line` underline that turns `ink` on hover.
- **Side notes.** A numbered `accent` superscript in the text. The note follows its paragraph in `.86rem` `muted`, with a 1px `line` rule on its left and the number in `accent`.
- **Figures** may extend into columns 11–12. They sit between `line` rules top and bottom, with a caption below in `.86rem` `muted`. Diagrams use only `ink`, `muted`, `faint`, `line` and `accent`, with 13px labels in `sans`, drawn at real pixel size so labels never shrink.
- **Code blocks** are a `ground-deep` plane with a `line` top edge. A bar shows the filename (uppercase, `faint`) and a Copy button; the code is in `code`. Highlighting uses only `accent` (keywords, numbers), `muted` (strings) and `faint` (comments). Long lines scroll inside the block, never the page.
- **Tables** use `line` rules only, with uppercase heads in `muted` and the first column at weight 500. Wide tables scroll inside their own wrapper.
- **Pull quote:** at most one per essay, in the `statement` style, first part `ink`, the rest `muted`.
- **End matter** follows the prose in columns 4–12. Each part is a small room with a 9rem label column:
  - Keep reading: previous and next post as an EntryList, then a MoreLink "All writing".
  - By email: one line on what and how often, a `ground-deep` field, and a `more`-style Subscribe button.
  - Comments: GitHub Discussions (Giscus), loaded only when the reader clicks "Load comments".
- **Below 860px** a post is one column: the arrival becomes a plain header, the contents column is hidden, and side notes and figures stay in the flow.

### The wall texture

- The wall carries two layers. Formwork joints sit on a 240×120 px grid as 1px `joint` lines. Tie holes sit on an 80×60 px grid as 2px `hole` dots.
- A second, brighter copy (`joint-lit` and `hole-lit`) is masked to a circle of radius `light` that follows a mouse pointer. On touch devices, or when the pointer is idle, the light drifts with the scroll position instead.
- Keep the texture behind everything. If you can notice it before the words, it is too strong.

## Motion

Motion should feel like light moving across a wall. It is slow, eased, and never bouncy. Use `cubic-bezier(.2,.7,.2,1)` for slides, `hover` for colour, and `slide` for movement.

- Rooms reveal on scroll with `animation-timeline: view()`. They fade from opacity .2 and translate 28px up to rest over the range `entry 0%`–`entry 70%`. Without support, they are fully visible.
- Under `prefers-reduced-motion`, remove all transitions, the drip, and the reveals. The hero renders one solved frame and stays still.

### The hero: Dijkstra, pressed into the wall

The opening shows Dijkstra's algorithm finding the shortest route from A to B on a random graph. It is the site's only moving picture. Draw it in `ink`, `accent` and `glow`, so it blends into the wall instead of sitting on it.

**Graph**
- Use Poisson-disc nodes with a minimum spacing of 40px (30px when the canvas is narrower than 520px), up to 170 nodes, inset 18px.
- Connect each node to its 3 nearest neighbours closer than 2.6 × the spacing.
- Pick A from the leftmost 8% of the inner region (x .2–.82, y .24–.76). Pick B from the rightmost 10% of the nodes reachable from A.
- The canvas is masked by `radial-gradient(ellipse 60% 62% at 52% 50%, #000 38%, rgba(0,0,0,.55) 70%, transparent 100%)`, so the graph dissolves into the wall at its edges.

**Cycle:** explore → trace (`trace`) → hold (`hold`) → fade (`fade`) → rebuild.
- Settle one node every `clamp(3400 / n, 16, 60)` ms.
- Clicking the canvas moves B to the nearest node and restarts the search.

**While searching**
- Edges are 1px `ink` at .085 (.08 at night). An explored edge darkens to `ink` .14 over `edge-in`.
- Unvisited nodes are 1.7px dots in `ink` .2. Frontier nodes are 3.2px rings in `ink` .45.
- A node flashes when settled: `accent` .82 → .42, radius 4 → 2, over `settle-flash`.
- **The search tree glows softly.** Draw the best-known route to every settled node (`prev[]`) as a 5px `glow` halo (.55 by day, .12 at night) under a 1.4px `accent` line (.54 by day, .46 at night). Each branch fades in over `tree-in`.

**When B is first settled**, everything below happens at once.
- **A and B pulse together** for `pulse`: smoothstep fe = f²(3 − 2f).
  - Each disc grows from 5.5px to 11.5px and fills with `accent`.
  - A ring expands 26px outward and fades out.
  - The disc gets a `glow` bloom with blur 20.
  - The labels grow from 12px to 15px.
- **The shortest path becomes the brightest thing on screen.** Over `path-in` (easeOut):
  - The halo widens from 5px to 8px in `glow` (.95, with shadow blur 12 by day; .38, with blur 16 at night).
  - The line on top goes from `accent` .46 at 1.4px to `accent` .96 at 2.2px.
- **Everything else steps back** over `dim`:
  - The tree halo fades to nothing.
  - Tree lines drop to 35% of their strength.
  - Node fills and frontier rings drop to 60%.
- There is no travelling dot. The path appears whole.

**The HUD** under the opening reads `Dijkstra · A → B · searching|shortest path · settled n/N · cost x`, with the cost shown as distance / 40, to one decimal.

**Tuning:** every constant above lives in the CMS settings file, not in the component, so the lines can be tweaked without touching code. Edit them there.

## States and interaction

- **Links** change to `accent` (nav) or `ink` (muted links) over `hover`. Closing links also draw a 1px `ink` underline.
- **Entries** slide right by `entry-shift` on hover. Entries have no background change and no underline.
- **"More" links** end in a `rule-short` hairline that grows to `rule-long` on hover.
- **Focus:** a 1px solid `ink` outline at 4px offset (`:focus-visible`) on every interactive element, in every scheme. Never remove it.
- **Forms:** use a `ground-deep` field with a `line` bottom border. The border becomes `ink` on focus. Labels use the `meta` style in `muted`. Buttons use the `more` style.

## Iconography

There are no icon sets and no logos. The site mark is the name, set in `nav`. The only glyphs are `→` in the HUD, `↗` after external links, and `·` as a separator.

## Do and don't

- **Do** let a single hairline separate things. **Don't** box them.
- **Do** keep one accent moment per screen. **Don't** colour headings, buttons and links all at once.
- **Do** move content into the next room. **Don't** add a carousel, tabs or accordions to fit more in.
- **Do** use the hero only on the home page. **Don't** reuse the graph as a section divider or a loading spinner.
- **Do** check every new text colour against `ground` in all four schemes. **Don't** trust a check in a single scheme.

## Components

### HeroGraph

The site's only moving picture. It shows Dijkstra's algorithm finding the shortest route from A to B on a random graph, drawn in `ink`, `accent` and `glow` so that it reads as light on the wall.

#### Use

- Use it once, on the home page's arrival screen. Place it in columns 4–12 at 2:1, or across all 12 columns at 3:2 below 860px.
- The consumer provides only a sized container. The component builds its own graph and restarts after every solve.
- Render the HUD line (`hud` style, `faint`) under the hero. It reads `Dijkstra · A → B · searching | shortest path · settled n/N · cost x`.
- Clicking the canvas moves B to the nearest node and restarts the search.
- The canvas reads `--ink`, `--accent`, `--ground` and `--glow` from the root. It re-reads them whenever `data-scheme` changes, so it follows the wall from day to night.

#### Behaviour (full constants in the brand book, Motion)

1. **While searching:** the tree of best-known routes to settled nodes glows softly.
2. **When B is first settled:** A and B glow and pulse together, the shortest path brightens to full, and the rest of the tree dims.
3. **Then:** the solved graph holds, fades out, and a new graph is built.

There is no travelling dot.

#### Settings

Read every number (spacing, node cap, timings, alphas, widths) from the CMS settings file. Do not hard-code them. The values shown here are the defaults.

#### Accessibility

- Give the canvas `role="img"` and an `aria-label` that describes what it shows and that a click moves B.
- Under `prefers-reduced-motion`, draw one solved frame with no animation.
- Pause the animation when the canvas is off-screen or the tab is hidden.

#### Don't

- Don't put text other than the A/B labels on the canvas.
- Don't add colour beyond `accent` and `glow`.
- Don't remove the radial mask. The graph must dissolve into the wall at its edges.

### Room

The unit every page below the arrival screen is built from: an uppercase label on the left, the content on the right, and a single hairline above.

#### Use

- **Consumer provides:**
  - a label: one or two words, sentence case in the source, set uppercase by CSS;
  - the body: a statement, an EntryList, prose, or a form;
  - optionally, a MoreLink at the end.
- **Grid:** the label spans columns 1–3 in `room-label` (`muted`), and the body spans columns 4–12. Below 860px, both span all 12 columns.
- **Spacing:** vertical padding is `clamp(5rem, 13vh, 9.5rem)` (`room-min`–`room-max`), with a 1px `line` top border. Blocks inside are `stack` apart.
- **Reveal:** the body fades in from opacity .2 and 28px lower as it enters the viewport (`animation-timeline: view()`). It is fully visible without support or under reduced motion.
- **Statements:** a first-person paragraph uses `statement`, with the first sentence in `ink` and the rest in a `muted` span.

#### Don't

- Don't give a room a background, a box, or a second border.
- Don't put two labels in one room. If content needs two labels, it is two rooms.
- Don't nest a room inside another room.

### EntryList

A list of essays, notes or projects. Each row is one link, and rows are separated by hairlines.

#### Use

- **Consumer provides** items, each with:
  - a lead: a date as `2026.11.24`, or a kind such as `Website` or `USC`;
  - a title;
  - an optional summary of one sentence;
  - an aside, such as `Essay · 14 min`, `Note · 2 min` or `Demo ↗`;
  - an href.
- **Row:** a three-column grid of `date-col` | title block | aside. Vertical padding is `entry`.
- **Styles:**
  - Essays and projects use `entry-title`.
  - Short notes (TIL) use `note-title` and carry no summary.
  - Summaries use `body` in `muted`, at most 56ch.
  - Leads and asides use `meta` in `faint`.
- **Hairlines:** a 1px `line` above every row and below the last one.
- **Hover:** the whole row slides right by `entry-shift` over `slide`. There is no background change and no underline.
- **Below 860px:** the row becomes one column, and the aside moves above the title.
- External links end with ` ↗` and open in a new tab with `rel="noopener"`.

#### Don't

- Don't add thumbnails, tags, or tag chips. Writing is found by its title.
- Don't show more than six rows on the home page. End the list with a MoreLink to the full archive.

### MoreLink

The way out of a room. An uppercase link followed by a short hairline that lengthens on hover. Also covers the closing row of links.

#### Use

- **Consumer provides:** a label of two or three words ("All writing", "More about me") and an href.
- **Style:** `more`, in `ink`, `stack` below the content it follows.
- **Rule:** after the label comes a 1px rule of `rule-short`, which grows to `rule-long` over `slide`.
- **Closing links** ("Contact form", "GitHub", "LinkedIn", "RSS") use the same style in `muted`. On hover they turn `ink` and draw a 1px `ink` underline.
- **Focus:** a 1px `ink` outline at 4px offset.
- **States in the preview:** rest, hover and focus, then the closing links with GitHub hovered.

#### Don't

- Don't use an arrow glyph in place of the rule.
- Don't use it as a button inside a form. Form buttons share the style but carry no rule.
