import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'writing'>

/** Published posts, newest first. Drafts appear only in `npm run dev`. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('writing', ({ data }) => import.meta.env.DEV || !data.draft)
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
}

/** 2026.11.24 — the date format used everywhere on the site. */
export const formatDate = (d: Date) =>
  `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}`

export const isoDate = (d: Date) => d.toISOString().slice(0, 10)

/** Minutes to read, counting prose only (code blocks, imports and markup are left out). */
export function readingMinutes(body = ''): number {
  const prose = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^(import|export)\s.*$/gm, ' ')
    .replace(/<[^>]+>/g, ' ')
  const words = prose.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export const kindLabel = (kind: Post['data']['kind']) => (kind === 'note' ? 'Note' : 'Essay')

export const postUrl = (post: Post) => `/writing/${post.id}/`
