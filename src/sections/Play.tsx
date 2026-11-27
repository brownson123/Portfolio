import { useEffect, useRef, useState } from 'react'
import { Reveal, Roll, SectionHead, Words } from '../components/ui'
import type { Engine } from '../game/engine'
import { setOverlay, useOverlay } from '../lib/state'
import { finePointer, reducedMotion, store } from '../lib/util'

type Best = { rank: string; commits: number; time: number } | null

export function Play() {
  const { game } = useOverlay()
  const screen = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)
  const [best, setBest] = useState<Best>(null)

  useEffect(() => setBest(store<Best>('bo.best', null)), [game])

  // A still frame from the game. On desktop it plays itself while you hover over it, and only then.
  useEffect(() => {
    if (game || !screen.current) return
    let dead = false
    let ro: ResizeObserver | null = null
    import('../game/engine').then(({ Engine }) => {
      if (dead || !screen.current) return
      const e = new Engine(screen.current, {}, { demo: true })
      e.still()
      engine.current = e
      ro = new ResizeObserver(() => {
        e.resize()
        if (!e.running) e.still()
      })
      ro.observe(screen.current)
    })
    return () => {
      dead = true
      ro?.disconnect()
      engine.current?.stop()
      engine.current = null
    }
  }, [game])

  const start = () => setOverlay({ game: true })
  const demo = (on: boolean) => {
    if (!finePointer() || reducedMotion() || !engine.current) return
    if (on) engine.current.start()
    else engine.current.stop()
  }

  return (
    <section id="play" data-chapter="play" className="wrap pt-24 lg:pt-32 pb-28 lg:pb-36 overflow-hidden">
      <SectionHead label="Play" n="06" />
      <div className="grid12 gap-y-12 mt-10 lg:mt-14 items-center">
        <div className="col-span-12 lg:col-span-5">
          <h2 className="display m-0 text-[clamp(3.25rem,7.4vw,8rem)]">
            <Words text="Or just *play* my life." />
          </h2>
          <Reveal>
            <p className="text-[1.125rem] leading-[1.5] mt-8 mb-0 max-w-[28rem] opacity-90">A small game I built along my real timeline. Each scan point tells you about a project. It takes about two minutes.</p>
            <div className="flex flex-wrap items-center gap-4 mt-8">
              <button className="btn !min-h-14 !px-7 !text-base" onClick={start}>
                <Roll>Start the game</Roll>
              </button>
              {best && <span className="text-[0.875rem] opacity-80">Your best: {best.rank}, {best.commits} commits</span>}
            </div>
          </Reveal>
        </div>

        <div className="col-span-12 lg:col-span-7 min-w-0">
          <Reveal>
            <button
              onClick={start}
              onPointerEnter={() => demo(true)}
              onPointerLeave={() => demo(false)}
              aria-label="Start the game"
              className="block w-full max-w-[680px] ml-auto border-0 p-2 lg:p-2.5 rounded-[14px] bg-[#0c0c0c] shadow-[0_40px_80px_-30px_rgba(0,0,20,.6)] transition-transform duration-500 hover:-rotate-1"
            >
              <div className="relative aspect-[16/10] rounded-[7px] overflow-hidden bg-[#8ecbff]">
                <canvas ref={screen} className="absolute inset-0 w-full h-full" style={{ imageRendering: 'pixelated' }} aria-hidden />
              </div>
            </button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
