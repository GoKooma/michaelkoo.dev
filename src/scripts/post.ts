/* Post pages: reading progress and the lit contents entry. */

const slit = document.querySelector<HTMLElement>('.slit')
const prose = document.querySelector<HTMLElement>('.prose')

if (slit && prose) {
  const progress = () => {
    const r = prose.getBoundingClientRect()
    const total = r.height - innerHeight * 0.6
    const p = Math.max(0, Math.min(1, (innerHeight * 0.4 - r.top) / Math.max(1, total)))
    slit.style.setProperty('--p', String(p))
  }
  addEventListener('scroll', progress, { passive: true })
  addEventListener('resize', progress)
  progress()
}

const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]')]
if (links.length) {
  const targets = links
    .map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))))
    .filter((el): el is HTMLElement => !!el)
  const light = (id: string) =>
    links.forEach(a =>
      a.classList.toggle('on', a.hash === `#${encodeURIComponent(id)}` || a.hash === `#${id}`),
    )
  const sections = new IntersectionObserver(
    entries => entries.forEach(e => e.isIntersecting && light(e.target.id)),
    { rootMargin: '0px 0px -70% 0px' },
  )
  targets.forEach(t => sections.observe(t))
}
