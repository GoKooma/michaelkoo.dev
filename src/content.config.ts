import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/**
 * Writing: one file per post in src/content/writing.
 * - kind "essay": a deep dive. Opens on its own arrival screen with a contents column.
 * - kind "note": a short TIL. No arrival screen.
 * Posts with draft: true show in `npm run dev` and never in the built site.
 */
const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    kind: z.enum(['essay', 'note']).default('essay'),
    draft: z.boolean().default(false),
  }),
})

export const collections = { writing }
