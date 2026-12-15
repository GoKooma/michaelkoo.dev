// @ts-check
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import { createCssVariablesTheme } from 'shiki'

/* Code is coloured with CSS variables, so highlighting follows the day/night scheme.
   src/styles/global.css maps each --code-* variable to an Aperture token. */
const aperture = createCssVariablesTheme({
  name: 'aperture',
  variablePrefix: '--code-',
  variableDefaults: {},
  fontStyle: false,
})

/** Wraps every code block in the Aperture frame: a bar with the file name (or language) and a Copy button.
 *  Write ```ts title="orders.ts" in a post to name the file.
 *  @type {import('shiki').ShikiTransformer} */
const codeFrame = {
  name: 'aperture-code-frame',
  root(root) {
    const pre = root.children.find(n => n.type === 'element' && n.tagName === 'pre')
    if (!pre) return
    const raw = this.options.meta?.__raw ?? ''
    const title = /title="([^"]+)"/.exec(raw)?.[1] ?? this.options.lang ?? 'text'
    const el = (
      /** @type {string} */ tagName,
      properties = {},
      children = /** @type {any[]} */ ([]),
    ) => ({
      type: 'element',
      tagName,
      properties,
      children,
    })
    const text = (/** @type {string} */ value) => ({ type: 'text', value })
    root.children = /** @type {any} */ ([
      el('figure', { className: ['code'] }, [
        el('figcaption', { className: ['code-bar'] }, [
          el('span', {}, [text(title)]),
          el('button', { type: 'button', 'data-copy': '', hidden: true }, [text('Copy')]),
        ]),
        pre,
      ]),
    ])
  },
}

export default defineConfig({
  site: 'https://michaelkoo.dev',
  trailingSlash: 'ignore',
  integrations: [mdx(), sitemap()],
  markdown: {
    /* Mermaid blocks skip highlighting; src/scripts/diagrams.ts draws them in the browser. */
    syntaxHighlight: { type: 'shiki', excludeLangs: ['mermaid', 'math'] },
    shikiConfig: {
      theme: aperture,
      wrap: false,
      transformers: [codeFrame],
    },
  },
})
