import tokens from '../../design/tokens.json'
import { settings } from './settings'

/**
 * Builds the colour CSS from design/tokens.json, so DESIGN.md, the tokens file and the site
 * share one source. Every scheme gets a [data-scheme="…"] block; the script in the head picks
 * one from the visitor's local time. Without JavaScript, :root falls back to the day scheme,
 * or to the night scheme when the system prefers dark.
 */
type ColorToken = { name: string; value: Record<string, string> }

const colors = tokens.color.tokens as ColorToken[]
const schemes = tokens.color.themes.map(t => t.id)

const block = (scheme: string) => {
  const dark = scheme.endsWith('-night')
  const vars = colors.map(t => `--${t.name}:${t.value[scheme] ?? t.value[schemes[0]]};`).join('')
  return `${vars}color-scheme:${dark ? 'dark' : 'light'};-webkit-font-smoothing:${dark ? 'antialiased' : 'auto'};`
}

const dayScheme = `${settings.theme.day}-day`
const nightScheme = `${settings.theme.night}-night`

export const themeCss = [
  `:root{${block(dayScheme)}}`,
  `@media (prefers-color-scheme: dark){:root:not([data-scheme]){${block(nightScheme)}}}`,
  ...schemes.map(s => `:root[data-scheme="${s}"]{${block(s)}}`),
].join('\n')

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Passed to the inline head script that sets data-scheme before first paint. */
export const themeConfig = {
  day: dayScheme,
  night: nightScheme,
  nightFrom: minutes(settings.theme.nightFrom),
  dayFrom: minutes(settings.theme.dayFrom),
}
