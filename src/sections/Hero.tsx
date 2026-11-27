import { motion } from 'motion/react'
import { Halftone } from '../components/Halftone'
import { ArrowDown, Roll, Words } from '../components/ui'
import { hero, me } from '../data/content'
import { scrollToId } from '../lib/scroll'
import { setOverlay } from '../lib/state'

const FACTS = [
  ['Now', 'Project Manager, Huddle'],
  ['Before', 'SWE Intern, Turning Point Studios'],
  ['Studying', 'Computer Science, Sheridan College'],
  ['Based in', me.location],
]

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.2, 0.8, 0.2, 1] as const },
})

export function Hero() {
  return (
    <section id="door" data-chapter="door" className="relative flex flex-col" style={{ minHeight: '100svh' }}>
      <div className="wrap flex-1 flex flex-col pt-24 lg:pt-32 pb-5">
        <div className="grid12 gap-y-10">
          <div className="col-span-12 lg:col-span-9">
            <h1 className="lede m-0 text-[clamp(2.25rem,6.1vw,6.5rem)] max-w-[18ch]">
              <Words text={hero.line.replace('show off', '*show off*')} now delay={0.15} />
            </h1>
            <motion.div {...fade(0.7)} className="flex flex-wrap gap-2 mt-8 lg:mt-10">
              <button className="btn" onClick={() => scrollToId('builds')}>
                <Roll>See the work</Roll>
                <ArrowDown />
              </button>
              <button className="btn btn-ghost" onClick={() => setOverlay({ game: true })}>
                <Roll>Play the game</Roll>
              </button>
            </motion.div>
          </div>
        </div>

        <div className="flex-1 min-h-12" />

        <motion.div {...fade(0.5)} className="grid12 gap-y-4 mb-5 lg:mb-7 text-[0.875rem]">
          <dl className="contents">
            {FACTS.map(([k, v]) => (
              <div key={k} className="col-span-6 lg:col-span-2 hair-t pt-2.5">
                <dt className="meta opacity-55">{k}</dt>
                <dd className="m-0 mt-1 font-[540] leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="hidden lg:block lg:col-span-2 lg:col-start-11 self-end text-right text-[0.8125rem] opacity-55">Point at the name</div>
        </motion.div>
        <Halftone single="BROWNSON" stacked={['BROWN', 'SON']} ink="#0c0c0c" plate="#2337ff" label={me.first} maxHeight={0.36} />
      </div>
    </section>
  )
}
