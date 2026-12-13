import { z } from 'astro/zod'
import raw from '../settings/site.json'

/**
 * Site settings live in src/settings/site.json so they can be edited without touching code
 * (by hand today, through a CMS later). This schema checks the file at build time, so a typo
 * fails the build instead of shipping a broken page.
 */
const palette = z.enum(['concrete', 'espresso'])
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour HH:MM')
const n = (min: number, max: number) => z.number().min(min).max(max)

const schema = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  description: z.string().min(1),
  url: z.url(),
  theme: z.object({ day: palette, night: palette, nightFrom: clock, dayFrom: clock }),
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
  links: z.object({ github: z.url(), linkedin: z.url() }),
  contact: z.object({ formspreeId: z.string() }),
  // The CMS leaves empty optional fields out of the file, so these default to ''.
  newsletter: z.object({
    enabled: z.boolean(),
    action: z.string().default(''),
    blurb: z.string().default(''),
  }),
  comments: z.object({
    enabled: z.boolean(),
    repo: z.string().default(''),
    repoId: z.string().default(''),
    category: z.string().default(''),
    categoryId: z.string().default(''),
  }),
  analytics: z.object({ gtagId: z.string().default('') }),
  // Writing appears on the home page and in the nav once this many posts are live.
  // rss: whether to publish /rss.xml and link to it. Off until posting is regular.
  writing: z
    .object({ showFrom: z.int().min(1).max(50), rss: z.boolean().default(false) })
    .default({ showFrom: 3, rss: false }),
})

export type Settings = z.infer<typeof schema>
export type HeroSettings = Settings['hero']

export const settings: Settings = schema.parse(raw)
