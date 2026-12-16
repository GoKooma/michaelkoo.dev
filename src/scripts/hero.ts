/*
 * Dijkstra, pressed into the wall. See DESIGN.md › The hero.
 *
 * While searching, the best-known route to every settled node glows softly. The moment B is
 * settled, A and B pulse together, the shortest path brightens to full and the rest of the
 * tree steps back. Then the graph holds, fades and is rebuilt. Every number comes from
 * src/data/settings.json (hero), so the lines can be tuned without touching this file.
 */
import type { HeroSettings } from '../lib/data'
import { track } from '../lib/track'

type RGB = [number, number, number]
type Edge = { a: number; b: number; key: string }
type Link = { to: number; w: number; e: Edge }
type State = 'explore' | 'trace' | 'hold' | 'fade'

const parseColor = (s: string): RGB | null => {
  s = s.trim()
  if (!s) return null
  if (s.startsWith('#')) {
    let h = s.slice(1)
    if (h.length < 6) h = [...h].map(c => c + c).join('')
    const n = parseInt(h.slice(0, 6), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
  }
  const m = s.match(/[\d.]+/g)
  return m ? [Number(m[0]), Number(m[1]), Number(m[2])] : null
}
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

export function startHero(box: HTMLElement, cv: HTMLCanvasElement) {
  const S = JSON.parse(box.dataset.hero ?? '{}') as HeroSettings
  const { graph: G, timing: T, lines: L, endpoints: P } = S
  const ctx = cv.getContext('2d')
  if (!ctx) return
  const root = document.documentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const hud = (k: string) => document.querySelector<HTMLElement>(`[data-hud="${k}"]`)
  const hudState = hud('state'),
    hudSettled = hud('settled'),
    hudTotal = hud('total'),
    hudCost = hud('cost')
  const set = (el: HTMLElement | null, v: string | number) => el && (el.textContent = String(v))

  /* ---------- colours from the current scheme ---------- */
  let INK: RGB = [31, 20, 13],
    ACC: RGB = INK,
    GROUND: RGB = [238, 229, 216],
    GLOW: RGB = [255, 238, 200],
    DARK = false
  function readTokens() {
    const cs = getComputedStyle(root)
    const g = (k: string) => parseColor(cs.getPropertyValue(k))
    INK = g('--ink') ?? INK
    GROUND = g('--ground') ?? GROUND
    ACC = g('--accent') ?? INK
    GLOW = g('--glow') ?? GLOW
    DARK = (GROUND[0] + GROUND[1] + GROUND[2]) / 3 < 100
  }
  const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`
  const ink = (a: number) => rgba(INK, a)
  const acc = (a: number) => rgba(ACC, a)
  const glow = (a: number) => rgba(GLOW, a)
  const ground = (a: number) => rgba(GROUND, a)

  /* ---------- graph and search state ---------- */
  let W = 0,
    H = 0,
    lastW = 0
  let nodes: { x: number; y: number }[] = [],
    adj: Link[][] = [],
    edges: Edge[] = [],
    A = 0,
    B = 0
  let dist = new Float64Array(0),
    prev = new Int32Array(0),
    settled = new Uint8Array(0),
    settledAt = new Float64Array(0)
  let open = new Set<number>(),
    explored = new Map<string, number>(),
    count = 0,
    path: number[] | null = null
  let reachedAt = 0,
    state: State = 'explore',
    phase = 0,
    last = 0,
    every = 50,
    raf = 0,
    visible = true
  const rand = (a: number, b: number) => a + Math.random() * (b - a)

  function build() {
    const r = box.getBoundingClientRect()
    W = Math.max(1, r.width)
    H = Math.max(1, r.height)
    lastW = W
    const dpr = Math.min(2, devicePixelRatio || 1)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    const pad = 18,
      minD = W < 520 ? G.spacingNarrow : G.spacing
    const target = Math.min(
      G.maxNodes,
      Math.round(((W - 2 * pad) * (H - 2 * pad)) / (minD * minD * 1.55)),
    )
    nodes = []
    for (let tries = 0; nodes.length < target && tries < target * 80; tries++) {
      const p = { x: rand(pad, W - pad), y: rand(pad, H - pad) }
      if (nodes.every(n => (n.x - p.x) ** 2 + (n.y - p.y) ** 2 > minD * minD)) nodes.push(p)
    }
    adj = nodes.map(() => [])
    edges = []
    const seen = new Set<string>()
    nodes.forEach((a, i) =>
      nodes
        .map((b, j) => ({ j, d: Math.hypot(b.x - a.x, b.y - a.y) }))
        .filter(o => o.j !== i && o.d < minD * G.reach)
        .sort((x, y) => x.d - y.d)
        .slice(0, G.neighbors)
        .forEach(({ j, d }) => {
          const key = i < j ? `${i}-${j}` : `${j}-${i}`
          if (seen.has(key)) return
          seen.add(key)
          const e = { a: i, b: j, key }
          edges.push(e)
          adj[i].push({ to: j, w: d, e })
          adj[j].push({ to: i, w: d, e })
        }),
    )
    // keep A and B inside the part of the graph that is fully visible
    const byX = [...nodes.keys()]
      .filter(
        i =>
          nodes[i].x > W * 0.2 &&
          nodes[i].x < W * 0.82 &&
          nodes[i].y > H * 0.24 &&
          nodes[i].y < H * 0.76,
      )
      .sort((p, q) => nodes[p].x - nodes[q].x)
    A = byX[Math.floor(Math.random() * Math.max(1, Math.floor(byX.length * 0.08)))] ?? 0
    const reach = new Uint8Array(nodes.length),
      q = [A]
    reach[A] = 1
    while (q.length) {
      const u = q.shift()!
      adj[u].forEach(({ to }) => {
        if (!reach[to]) {
          reach[to] = 1
          q.push(to)
        }
      })
    }
    const right = byX
      .filter(i => reach[i] && i !== A)
      .slice(-Math.max(1, Math.floor(byX.length * 0.1)))
    B = right.length ? right[Math.floor(Math.random() * right.length)] : A
    set(hudTotal, nodes.length)
    reset(performance.now())
  }

  function reset(now: number) {
    const n = nodes.length
    dist = new Float64Array(n).fill(Infinity)
    dist[A] = 0
    prev = new Int32Array(n).fill(-1)
    settled = new Uint8Array(n)
    settledAt = new Float64Array(n)
    open = new Set([A])
    explored = new Map()
    count = 0
    path = null
    reachedAt = 0
    state = 'explore'
    phase = last = now
    every = Math.max(T.stepMin, Math.min(T.stepMax, T.stepBudget / Math.max(1, n)))
    set(hudState, 'searching')
    set(hudCost, '–')
    set(hudSettled, 0)
  }

  function step(now: number) {
    let u = -1,
      best = Infinity
    open.forEach(i => {
      if (dist[i] < best) {
        best = dist[i]
        u = i
      }
    })
    if (u < 0) {
      state = 'hold'
      phase = now
      return
    }
    open.delete(u)
    settled[u] = 1
    settledAt[u] = now
    set(hudSettled, ++count)
    if (u === B) {
      path = []
      for (let v = B; v !== -1; v = prev[v]) path.unshift(v)
      reachedAt = now
      state = 'trace'
      phase = now
      set(hudCost, (dist[B] / 40).toFixed(1))
      set(hudState, 'shortest path')
      return
    }
    adj[u].forEach(({ to, w, e }) => {
      if (settled[to]) return
      if (!explored.has(e.key)) explored.set(e.key, now)
      const nd = dist[u] + w
      if (nd < dist[to]) {
        dist[to] = nd
        prev[to] = u
        open.add(to)
      }
    })
  }

  function draw(now: number) {
    const c = ctx!
    c.clearRect(0, 0, W, H)
    const line = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      c.beginPath()
      c.moveTo(a.x, a.y)
      c.lineTo(b.x, b.y)
      c.stroke()
    }
    const dot = (p: { x: number; y: number }, r: number) => {
      c.beginPath()
      c.arc(p.x, p.y, r, 0, Math.PI * 2)
    }

    // the network: hairlines in the concrete
    c.lineWidth = 1
    c.strokeStyle = ink(DARK ? L.edgeNight : L.edgeDay)
    c.beginPath()
    edges.forEach(e => {
      c.moveTo(nodes[e.a].x, nodes[e.a].y)
      c.lineTo(nodes[e.b].x, nodes[e.b].y)
    })
    c.stroke()
    explored.forEach((t0, key) => {
      const [a, b] = key.split('-').map(Number)
      const k = reduce ? 1 : clamp01((now - t0) / T.edgeIn)
      c.strokeStyle = ink(0.07 + 0.07 * k)
      line(nodes[a], nodes[b])
    })

    // once B is reached, everything but the winning route steps back
    const dm = reachedAt ? (reduce ? 1 : easeOut(clamp01((now - reachedAt) / T.dim))) : 0

    // the search tree: the best-known route to every settled node, softly lit
    const tree = (style: (a: number) => string, width: number, alpha: (k: number) => number) => {
      c.lineWidth = width
      nodes.forEach((p, i) => {
        if (!settled[i] || prev[i] < 0) return
        const a = alpha(reduce ? 1 : clamp01((now - settledAt[i]) / T.treeIn))
        if (a <= 0.003) return
        c.strokeStyle = style(a)
        line(nodes[prev[i]], p)
      })
    }
    c.save()
    c.lineCap = 'round'
    tree(glow, L.treeGlowWidth, k => (DARK ? L.treeGlowNight : L.treeGlowDay) * k * (1 - dm))
    tree(
      acc,
      L.treeLineWidth,
      k => (DARK ? L.treeLineNight : L.treeLineDay) * k * (1 - (1 - L.treeDimTo) * dm),
    )
    c.restore()

    nodes.forEach((p, i) => {
      if (settled[i]) {
        const f = reduce ? 0 : Math.max(0, 1 - (now - settledAt[i]) / T.settleFlash)
        c.fillStyle = acc((0.42 + 0.4 * f) * (1 - 0.4 * dm))
        dot(p, 2 + 2 * f)
        c.fill()
      } else if (open.has(i)) {
        c.strokeStyle = ink(0.45 * (1 - 0.4 * dm))
        dot(p, 3.2)
        c.stroke()
      } else {
        c.fillStyle = ink(0.2)
        dot(p, 1.7)
        c.fill()
      }
    })

    // the route: the moment B is reached, the whole A-to-B path brightens at once
    if (path && path.length > 1) {
      const route = path
      const b = reduce ? 1 : easeOut(clamp01((now - reachedAt) / T.pathIn))
      const trace = () => {
        c.beginPath()
        c.moveTo(nodes[route[0]].x, nodes[route[0]].y)
        for (let k = 1; k < route.length; k++) c.lineTo(nodes[route[k]].x, nodes[route[k]].y)
        c.stroke()
      }
      c.save()
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.shadowColor = glow(DARK ? 0.6 * b : b)
      c.shadowBlur = (DARK ? 16 : 12) * b
      c.strokeStyle = glow(DARK ? 0.38 * b : 0.95 * b)
      c.lineWidth = L.treeGlowWidth + (L.pathGlowWidth - L.treeGlowWidth) * b
      trace()
      c.shadowBlur = 0
      c.strokeStyle = acc(0.46 + 0.5 * b)
      c.lineWidth = L.treeLineWidth + (L.pathLineWidth - L.treeLineWidth) * b
      trace()
      c.restore()
    }

    // A and B: when the search reaches B, both ends light up and pulse together
    const f = reachedAt && !reduce ? Math.max(0, 1 - (now - reachedAt) / T.pulse) : 0
    const fe = f * f * (3 - 2 * f)
    const endpoint = (p: { x: number; y: number } | undefined, label: string) => {
      if (!p) return
      const r = P.radius + P.pulseGrow * fe
      if (f > 0) {
        c.strokeStyle = acc(0.5 * fe)
        c.lineWidth = 1.2
        dot(p, r + 2 + (1 - f) * P.ringTravel)
        c.stroke()
      }
      c.save()
      if (f > 0) {
        c.shadowColor = glow(DARK ? 0.8 : 1)
        c.shadowBlur = P.bloom * fe
      }
      c.fillStyle = ground(1)
      dot(p, r)
      c.fill()
      c.restore()
      if (f > 0) {
        c.fillStyle = acc(0.9 * fe)
        dot(p, r)
        c.fill()
      }
      c.strokeStyle = acc(0.9)
      c.lineWidth = 1.4
      dot(p, r)
      c.stroke()
      c.fillStyle = ink(0.9)
      c.font = `500 ${Math.round(12 + 3 * fe)}px "Zen Kaku Gothic New", "Helvetica Neue", sans-serif`
      c.textAlign = 'center'
      c.textBaseline = 'bottom'
      c.fillText(label, p.x, p.y - r - 6)
    }
    endpoint(nodes[A], 'A')
    endpoint(nodes[B], 'B')

    if (state === 'fade') {
      c.save()
      c.globalCompositeOperation = 'destination-out'
      c.fillStyle = `rgba(0,0,0,${clamp01((now - phase) / T.fade)})`
      c.fillRect(0, 0, W, H)
      c.restore()
    }
  }

  /** Reduced motion: solve at once and draw the finished picture. */
  function runToEnd() {
    const now = performance.now()
    while (state === 'explore') step(now)
    reachedAt = now - 1e5
    state = 'hold'
    explored.forEach((_, k) => explored.set(k, 0))
    settledAt.fill(0)
    draw(now)
  }

  function frame(now: number) {
    raf = 0
    if (!visible || document.hidden) return
    if (state === 'explore') {
      for (let g = 0; now - last >= every && state === 'explore' && g < 6; g++) {
        step(now)
        last += every
      }
    } else if (state === 'trace' && now - phase >= T.trace) {
      state = 'hold'
      phase = now
    } else if (state === 'hold' && now - phase >= T.hold) {
      state = 'fade'
      phase = now
    } else if (state === 'fade' && now - phase >= T.fade) build()
    draw(now)
    raf = requestAnimationFrame(frame)
  }
  const start = () => {
    if (reduce) return runToEnd()
    if (!raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  let moved = false
  box.addEventListener('click', ev => {
    if (!moved) {
      moved = true
      track('hero_move')
    }
    const r = cv.getBoundingClientRect(),
      x = ev.clientX - r.left,
      y = ev.clientY - r.top
    let best = -1,
      bd = Infinity
    nodes.forEach((p, i) => {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2
      if (i !== A && d < bd) {
        bd = d
        best = i
      }
    })
    if (best < 0) return
    B = best
    reset(performance.now())
    start()
  })

  const seen = new IntersectionObserver(es => {
    visible = es[0].isIntersecting
    if (visible) start()
  })
  seen.observe(box)
  document.addEventListener('visibilitychange', () => !document.hidden && start())
  let rt = 0
  const resized = new ResizeObserver(() => {
    clearTimeout(rt)
    rt = window.setTimeout(() => {
      if (Math.abs(box.getBoundingClientRect().width - lastW) > 30 || !nodes.length) {
        build()
        start()
      }
    }, 150)
  })
  resized.observe(box)
  // follow the wall from day to night
  const schemeWatch = new MutationObserver(() => {
    readTokens()
    if (reduce) draw(performance.now())
  })
  schemeWatch.observe(root, { attributes: true, attributeFilter: ['data-scheme'] })

  readTokens()
  build()
  start()
}
