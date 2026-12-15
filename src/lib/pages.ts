import { z } from 'astro/zod'
import aboutRaw from '../settings/about.json'
import workRaw from '../settings/work.json'

/**
 * Page copy that is edited in the CMS: src/settings/about.json and src/settings/work.json.
 * Checked at build time like site.json, so a bad edit fails the build instead of the page.
 */

/** A statement: the first sentence in ink, the rest (optional) in the muted tone. */
const statement = { statement: z.string().min(1), quiet: z.string().default('') }

/** The first room also stands in for the About section on the home page. */
const about = z.object({
  rooms: z
    .array(
      z.object({
        label: z.string().min(1),
        ...statement,
        link: z.object({ label: z.string().min(1), href: z.string().min(1) }).optional(),
      }),
    )
    .min(1),
})

const work = z.object({
  projects: z.array(
    z.object({
      kind: z.string().min(1),
      title: z.string().min(1),
      summary: z.string().default(''),
      href: z.url(),
      action: z.string().min(1),
    }),
  ),
})

export const aboutPage = about.parse(aboutRaw)
export const workList = work.parse(workRaw).projects

/** "Days" → "days", for room anchors. */
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
