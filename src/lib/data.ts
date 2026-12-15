import { z } from 'astro/zod'
import profileRaw from '../data/profile.json'
import aboutRaw from '../data/about.json'
import workRaw from '../data/work.json'
import pagesRaw from '../data/pages.json'
import settingsRaw from '../data/settings.json'

/**
 * Everything editable lives in src/data, one file per subject, and each fact is stored once:
 *
 *   profile.json   who you are: name, tagline, description, links
 *   about.json     the About page sections (the first also opens the home page)
 *   work.json      the projects in the Work section
 *   pages.json     the text of the Writing and Contact pages
 *   settings.json  how the site behaves: URL, light, integrations, Writing switches, hero tuning
 *
 * Posts are separate (src/content.config.ts). The CMS (src/cms/config.yml) edits these files
 * field for field; keep the two in step. Every file is checked here at build time, so a bad edit
 * fails the build instead of shipping a broken page.
 *
 * The CMS leaves blank optional fields out of the files, so optional text defaults to ''.
 */
const text = z.string().min(1)
const optionalText = z.string().default('')

/* ------------------------------------------------------------------ profile.json */

const profileSchema = z.object({
  name: text,
  tagline: text,
  description: optionalText,
  links: z.array(z.object({ label: text, url: z.url() })),
})

const profileData = profileSchema.parse(profileRaw)

export const profile = {
  ...profileData,
  /** For search engines and link previews. Falls back to the tagline when left blank. */
  description: profileData.description || profileData.tagline,
}

/* ------------------------------------------------------------------ about.json */

/** A statement: the first sentence in ink, the rest (optional) in the muted tone. */
const statement = { statement: text, quiet: optionalText }

const aboutSchema = z.object({
  sections: z
    .array(
      z.object({
        label: text,
        ...statement,
        link: z.object({ label: text, href: text }).optional(),
      }),
    )
    .min(1),
})

export const about = aboutSchema.parse(aboutRaw)

/** The About section on the home page is the first section of the About page. */
export const aboutIntro = about.sections[0]

/* ------------------------------------------------------------------ work.json */

const workSchema = z.object({
  projects: z.array(
    z.object({
      title: text,
      kind: text,
      summary: optionalText,
      href: z.url(),
      action: text,
    }),
  ),
})

export const work = workSchema.parse(workRaw)

/* ------------------------------------------------------------------ pages.json */

const pagesSchema = z.object({
  writing: z.object({ intro: text, description: text }),
  contact: z.object({
    /** Also the heading of the closing wall at the foot of the home and About pages. */
    heading: text,
    intro: text,
    sent: text,
    failed: text,
  }),
})

export const pages = pagesSchema.parse(pagesRaw)

/* ------------------------------------------------------------------ settings.json */

const palette = z.enum(['concrete', 'espresso'])
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour HH:MM')
const n = (min: number, max: number) => z.number().min(min).max(max)

const settingsSchema = z.object({
  url: z.url(),
  theme: z.object({ day: palette, night: palette, nightFrom: clock, dayFrom: clock }),
  contact: z.object({ formspreeId: text }),
  newsletter: z.object({ enabled: z.boolean(), action: optionalText, blurb: optionalText }),
  comments: z.object({
    enabled: z.boolean(),
    repo: optionalText,
    repoId: optionalText,
    category: optionalText,
    categoryId: optionalText,
  }),
  analytics: z.object({ gtagId: optionalText }),
  // Writing appears on the home page and in the nav once this many posts are live.
  // rss: whether to publish /rss.xml and link to it. Off until posting is regular.
  writing: z
    .object({ showFrom: z.int().min(1).max(50), rss: z.boolean().default(false) })
    .default({ showFrom: 3, rss: false }),
  hero: z.object({
    graph: z.object({
      spacing: n(16, 120),
      spacingNarrow: n(12, 120),
      maxNodes: n(10, 400),
      neighbors: n(1, 8),
      reach: n(1, 6),
    }),
    timing: z.object({
      stepBudget: n(200, 30000),
      stepMin: n(4, 1000),
      stepMax: n(4, 1000),
      trace: n(0, 10000),
      hold: n(0, 60000),
      fade: n(0, 10000),
      settleFlash: n(0, 5000),
      treeIn: n(0, 5000),
      edgeIn: n(0, 5000),
      dim: n(0, 5000),
      pathIn: n(0, 5000),
      pulse: n(0, 10000),
    }),
    lines: z.object({
      edgeDay: n(0, 1),
      edgeNight: n(0, 1),
      treeGlowDay: n(0, 1),
      treeGlowNight: n(0, 1),
      treeLineDay: n(0, 1),
      treeLineNight: n(0, 1),
      treeGlowWidth: n(0, 20),
      treeLineWidth: n(0, 10),
      pathGlowWidth: n(0, 30),
      pathLineWidth: n(0, 10),
      treeDimTo: n(0, 1),
    }),
    endpoints: z.object({
      radius: n(1, 30),
      pulseGrow: n(0, 30),
      ringTravel: n(0, 100),
      bloom: n(0, 60),
    }),
  }),
})

export type Settings = z.infer<typeof settingsSchema>
export type HeroSettings = Settings['hero']

export const settings: Settings = settingsSchema.parse(settingsRaw)

/* ------------------------------------------------------------------ derived */

export interface SiteLink {
  label: string
  url: string
  external: boolean
}

/** Profile links, then RSS when the feed is on. Shown on the Contact page and the closing wall. */
export const elsewhere: SiteLink[] = [
  ...profile.links.map(l => ({ ...l, external: true })),
  ...(settings.writing.rss ? [{ label: 'RSS', url: '/rss.xml', external: false }] : []),
]

/** "Days" → "days", for section anchors. */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
