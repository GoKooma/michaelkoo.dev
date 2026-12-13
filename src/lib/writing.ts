import { getCollection, type CollectionEntry } from 'astro:content'
import { settings } from './settings'

export type Post = CollectionEntry<'writing'>

/** Netlify sets CONTEXT; drafts show in deploy previews and branch deploys, never in production. */
const previewBuild = ['deploy-preview', 'branch-deploy'].includes(process.env.CONTEXT ?? '')
const showDrafts = import.meta.env.DEV || previewBuild

/** Posts, newest first. Drafts appear in `npm run dev` and Netlify previews (marked "Draft"). */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('writing', ({ data }) => showDrafts || !data.draft)
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
}

/** Whether Writing is shown on the home page and in the nav: once `writing.showFrom` posts are
 *  live in this build (drafts count in dev and previews). Posts, /writing/ and RSS exist regardless. */
export async function writingShown(): Promise<boolean> {
  return (await getPosts()).length >= settings.writing.showFrom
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
