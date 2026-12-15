/*
 * Mermaid diagrams in posts. Write a ```mermaid block in any .md or .mdx post.
 *
 * Astro leaves mermaid blocks unhighlighted (markdown.syntaxHighlight.excludeLangs), so they
 * arrive as <pre><code class="language-mermaid">. This script loads Mermaid only on pages that
 * have one, draws each block in the Aperture colours, and redraws when the wall changes between
 * day and night. If anything fails, the source stays on the page as plain text.
 *
 * To mark the one node that matters, add `class nodeId accent` inside the diagram.
 */

const blocks = [...document.querySelectorAll<HTMLElement>('pre > code.language-mermaid')]

if (blocks.length) {
  const root = document.documentElement
  const token = (name: string) => getComputedStyle(root).getPropertyValue(`--${name}`).trim()

  const figures = blocks.map(code => {
    const pre = code.parentElement as HTMLElement
    const figure = document.createElement('figure')
    figure.className = 'diagram'
    figure.hidden = true
    pre.after(figure)
    return { pre, figure, source: code.textContent ?? '' }
  })

  const load = import('mermaid').then(m => m.default)
  let run = 0

  const draw = async () => {
    const mermaid = await load
    const mine = ++run
    const c = {
      ground: token('ground'),
      deep: token('ground-deep'),
      ink: token('ink'),
      muted: token('muted'),
      faint: token('faint'),
      accent: token('accent'),
      line: token('line'),
    }
    const font = getComputedStyle(document.body).fontFamily
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      look: 'classic', // flat edges; the default 'neo' look adds gradients and drop shadows
      layout: 'dagre', // Mermaid 12 defaults to ELK, which adds about 450 KB (gzipped) per page
      fontFamily: font,
      flowchart: { curve: 'linear' }, // straight connectors, like the hero's lines
      themeVariables: {
        fontFamily: font,
        fontSize: '15px',
        background: c.ground,
        textColor: c.ink,
        primaryColor: c.deep,
        primaryTextColor: c.ink,
        primaryBorderColor: c.faint,
        secondaryColor: c.deep,
        tertiaryColor: c.ground,
        lineColor: c.muted,
        edgeLabelBackground: c.ground,
        clusterBkg: c.ground,
        clusterBorder: c.line,
        noteBkgColor: c.deep,
        noteTextColor: c.muted,
        noteBorderColor: c.line,
        actorBkg: c.deep,
        actorBorder: c.faint,
        actorTextColor: c.ink,
        actorLineColor: c.faint,
        signalColor: c.ink,
        signalTextColor: c.ink,
        labelBoxBkgColor: c.deep,
        labelBoxBorderColor: c.faint,
        labelTextColor: c.ink,
        loopTextColor: c.muted,
        activationBkgColor: c.ground,
        activationBorderColor: c.faint,
        sequenceNumberColor: c.ground,
      },
      themeCSS: `
        .accent > rect, .accent > polygon, .accent > circle, .accent > path { stroke: ${c.accent} !important; stroke-width: 1.5px !important; }
        .accent .nodeLabel, .accent text { color: ${c.accent} !important; fill: ${c.accent} !important; font-weight: 500; }
        .flowchart-link, .messageLine0, .messageLine1 { stroke-width: 1px; }
      `,
    })
    for (const [i, f] of figures.entries()) {
      try {
        const { svg } = await mermaid.render(`diagram-${i}-${mine}`, f.source)
        if (mine !== run) return
        f.figure.innerHTML = svg
        const width = f.figure.querySelector('svg')?.viewBox.baseVal.width
        if (width) f.figure.style.setProperty('--natural', `${Math.round(width)}px`)
        f.figure.hidden = false
        f.pre.hidden = true
      } catch (err) {
        console.warn('Mermaid could not draw a diagram; showing its source instead.', err)
        f.figure.hidden = true
        f.pre.hidden = false
      }
    }
  }

  document.fonts.ready.then(draw)
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-scheme'] })
}
