/* Light across the concrete: a pool of light follows a mouse pointer.
   On touch, or when the pointer is idle, it drifts with the scroll position instead. */
const site = document.getElementById('site')
const lit = document.getElementById('lit')

if (site && lit) {
  let lastPointer = 0
  const setLight = (x: number, y: number) => {
    lit.style.setProperty('--lx', `${x}px`)
    lit.style.setProperty('--ly', `${y}px`)
  }
  addEventListener(
    'pointermove',
    e => {
      if (e.pointerType !== 'mouse') return
      lastPointer = performance.now()
      const r = site.getBoundingClientRect()
      setLight(e.clientX - r.left, e.clientY - r.top)
    },
    { passive: true },
  )
  addEventListener(
    'scroll',
    () => {
      if (performance.now() - lastPointer > 1200)
        setLight(innerWidth * 0.66, scrollY + innerHeight * 0.4)
    },
    { passive: true },
  )
  setLight(innerWidth * 0.66, innerHeight * 0.4)
}

/* Copy buttons on code blocks (rendered hidden; shown once this script runs). */
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach(button => {
  button.hidden = false
  button.addEventListener('click', async () => {
    const code = button.closest('.code')?.querySelector('code')?.textContent ?? ''
    try {
      await navigator.clipboard.writeText(code)
      button.textContent = 'Copied'
    } catch {
      button.textContent = 'Select to copy'
    }
    setTimeout(() => (button.textContent = 'Copy'), 1600)
  })
})
