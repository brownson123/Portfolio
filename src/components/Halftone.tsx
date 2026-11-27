import { useEffect, useRef } from 'react'
import { clamp, reducedMotion, smoothstep } from '../lib/util'

// A word set as a print halftone on a 45° dot screen.
// It holds perfectly still. Point at it (or drag a finger across it) and the dots
// under you swell, part, and show a second ink plate slipping out of register.

type Props = {
  /** One line on wide screens. */
  single: string
  /** Stacked lines on narrow screens. */
  stacked: string[]
  ink: string
  plate: string
  label: string
  /** Largest height as a fraction of the viewport. */
  maxHeight?: number
  className?: string
}

type Dot = { x: number; y: number; r: number; delay: number; s: number; ox: number; oy: number; k: number }

const FONT = '"Mona Sans Variable", system-ui, sans-serif'
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)

export function Halftone({ single, stacked, ink, plate, label, maxHeight = 0.42, className = '' }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = box.current!
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    const still = reducedMotion()
    let dots: Dot[] = []
    let W = 0
    let H = 0
    let cell = 8
    let lens = 120
    let pointer: { x: number; y: number } | null = null
    let intro = still ? Infinity : -1 // -1 = waiting to be seen
    let raf = 0
    let last = 0
    let dead = false

    const layout = () => {
      W = el.clientWidth
      if (!W) return
      const lines = W < 640 ? stacked : [single]
      const m = document.createElement('canvas').getContext('2d')!
      m.font = `820 100px ${FONT}`
      try {
        ;(m as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'semi-expanded'
      } catch {
        /* older browsers set the normal width, which still fits */
      }
      const widths = lines.map((l) => m.measureText(l).width)
      const probe = m.measureText('H')
      const cap = probe.actualBoundingBoxAscent / 100
      let size = (W / Math.max(...widths)) * 100
      const gap = 0.14
      const heightFor = (s: number) => s * cap * lines.length + s * cap * gap * (lines.length - 1)
      const max = innerHeight * maxHeight
      if (heightFor(size) > max) size *= max / heightFor(size)
      H = Math.ceil(heightFor(size) + 2)
      el.style.height = `${H}px`

      cell = clamp(W / 150, 6, 11)
      lens = clamp(W * 0.085, 64, 150)
      const dpr = Math.min(devicePixelRatio || 1, 2)
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Draw the type small, one pixel per half cell, and read coverage back from alpha.
      const half = cell / 2
      const cols = Math.ceil(W / half) + 1
      const rows = Math.ceil(H / half) + 1
      const off = document.createElement('canvas')
      off.width = cols
      off.height = rows
      const o = off.getContext('2d', { willReadFrequently: true })!
      o.scale(1 / half, 1 / half)
      o.font = m.font.replace('100px', `${size}px`)
      try {
        ;(o as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'semi-expanded'
      } catch {
        /* see above */
      }
      o.fillStyle = '#000'
      o.textBaseline = 'alphabetic'
      lines.forEach((l, i) => o.fillText(l, -size * 0.012, size * cap * (1 + i * (1 + gap))))
      const data = o.getImageData(0, 0, cols, rows).data

      // A 45° screen: every other row shifts by half a cell.
      const next: Dot[] = []
      for (let j = 0; j < rows; j++) {
        for (let i = j % 2; i < cols; i += 2) {
          const cover = data[(j * cols + i) * 4 + 3] / 255
          const x = i * half
          const y = j * half
          // Like light falling across a print: fuller at the bottom right.
          const tone = 0.62 + 0.38 * smoothstep(0, 1, (x / W) * 0.45 + (y / H) * 0.55)
          next.push({
            x,
            y,
            r: cover > 0.04 ? cell * 0.4 * Math.sqrt(cover) * tone : 0,
            delay: (x / W) * 0.55 + (y / H) * 0.2,
            s: 1,
            ox: 0,
            oy: 0,
            k: 0,
          })
        }
      }
      dots = next
      draw(0)
    }

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, W, H)
      let busy = false
      const p = pointer
      const t = intro
      const ease = Math.min(1, dt * 12)

      // Move every dot toward where the pointer wants it.
      for (let n = 0; n < dots.length; n++) {
        const d = dots[n]
        let tk = 0
        let tx = 0
        let ty = 0
        if (p) {
          const dx = d.x - p.x
          const dy = d.y - p.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < lens) {
            tk = 1 - smoothstep(0, lens, dist)
            const push = (tk * cell * 0.9) / (dist || 1)
            tx = dx * push
            ty = dy * push
          }
        }
        if (dt === 0) {
          d.k = tk
          d.ox = tx
          d.oy = ty
        } else {
          d.k += (tk - d.k) * ease
          d.ox += (tx - d.ox) * ease
          d.oy += (ty - d.oy) * ease
        }
        if (Math.abs(tk - d.k) > 0.002 || Math.abs(tx - d.ox) > 0.05 || Math.abs(ty - d.oy) > 0.05) busy = true
        d.s = t === Infinity ? 1 : t < 0 ? 0 : easeOutBack(clamp((t - d.delay) / 0.55))
      }
      if (t !== Infinity && t >= 0) {
        if (t > 1.3) intro = Infinity
        else busy = true
      }

      // Second plate first, slipping out from under the ink only where you touch.
      ctx.fillStyle = plate
      ctx.beginPath()
      for (let n = 0; n < dots.length; n++) {
        const d = dots[n]
        if (d.k < 0.01 || (!d.r && d.k < 0.2)) continue
        const r = Math.max(d.r, cell * 0.12 * d.k) * d.s * (1 + d.k * 0.55)
        const x = d.x + d.ox * 1.7
        const y = d.y + d.oy * 1.7
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
      ctx.fill()

      ctx.fillStyle = ink
      ctx.beginPath()
      for (let n = 0; n < dots.length; n++) {
        const d = dots[n]
        // Blank paper shows its screen faintly under the pointer.
        const r = (d.r ? d.r * (1 + d.k * 0.5) : cell * 0.07 * d.k) * d.s
        if (r < 0.15) continue
        const x = d.x + d.ox
        const y = d.y + d.oy
        ctx.moveTo(x + r, y)
        ctx.arc(x, y, r, 0, Math.PI * 2)
      }
      ctx.fill()
      return busy
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      if (intro >= 0 && intro !== Infinity) intro += dt
      raf = draw(dt) ? requestAnimationFrame(tick) : 0
      if (!raf) last = 0
    }
    const wake = () => {
      if (!raf && !dead) raf = requestAnimationFrame(tick)
    }

    const local = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const move = (e: PointerEvent) => {
      if (still) return
      pointer = local(e)
      wake()
    }
    const leave = () => {
      pointer = null
      wake()
    }
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerdown', move)
    cv.addEventListener('pointerleave', leave)
    cv.addEventListener('pointercancel', leave)
    const up = (e: PointerEvent) => e.pointerType !== 'mouse' && leave()
    cv.addEventListener('pointerup', up)

    // Develop the print once, the first time it is seen.
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && intro === -1) {
          intro = 0
          wake()
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)

    let w = 0
    const ro = new ResizeObserver(() => {
      if (el.clientWidth !== w) {
        w = el.clientWidth
        layout()
      }
    })
    document.fonts.load(`820 100px ${FONT}`).finally(() => {
      if (dead) return
      ro.observe(el)
      layout()
    })

    return () => {
      dead = true
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerdown', move)
      cv.removeEventListener('pointerleave', leave)
      cv.removeEventListener('pointercancel', leave)
      cv.removeEventListener('pointerup', up)
    }
  }, [single, stacked.join('|'), ink, plate, maxHeight])

  return (
    <div ref={box} role="img" aria-label={label} className={`relative w-full ${className}`} style={{ height: '18vw' }}>
      <canvas ref={canvas} className="absolute inset-0 w-full h-full touch-pan-y" aria-hidden />
    </div>
  )
}
