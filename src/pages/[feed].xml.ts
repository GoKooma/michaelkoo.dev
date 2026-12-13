/* /rss.xml, built only when writing.rss is on in src/settings/site.json. */
import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { settings } from '../lib/settings'
import { getPosts, postUrl } from '../lib/writing'

export function getStaticPaths() {
  return settings.writing.rss ? [{ params: { feed: 'rss' } }] : []
}

export async function GET(context: APIContext) {
  const posts = (await getPosts()).filter(p => !p.data.draft)
  return rss({
    title: `${settings.name} · Writing`,
    description: settings.description,
    site: context.site ?? settings.url,
    items: posts.map(p => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: postUrl(p),
      categories: [p.data.kind],
    })),
    customData: '<language>en</language>',
  })
}
