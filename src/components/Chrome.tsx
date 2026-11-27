import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { me, type ChapterId } from '../data/content'
import { scrollToId } from '../lib/scroll'
import { useApp } from '../lib/state'
import { Roll } from './ui'

const clock = () =>
  new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto' }).format(new Date())

// ------------------------------------------------------------ top bar
export function Header() {
  const chapter = useApp((s) => s.chapter)
  const [time, setTime] = useState(clock)
  useEffect(() => {
    const id = setInterval(() => setTime(clock()), 20_000)
    return () => clearInterval(id)
  }, [])
  const top = chapter === 'door'

  return (
    <header className="fixed top-0 inset-x-0 z-50 transition-colors duration-500" style={{ background: top ? 'transparent' : 'color-mix(in srgb, var(--bg) 88%, transparent)', backdropFilter: top ? undefined : 'blur(10px)' }}>
      <div className="wrap grid12 items-center h-14 text-[0.8125rem]">
        <button onClick={() => scrollToId('door')} className="col-span-6 md:col-span-3 justify-self-start bg-transparent border-0 p-0 text-current font-[620] tracking-[-0.01em]" aria-label="Back to the top">
          <Roll>{me.name}</Roll>
        </button>
        <div className="hidden md:block md:col-span-3 opacity-70">
          {me.location} <span className="num ml-1.5">{time}</span>
        </div>
        <div className="hidden lg:flex lg:col-span-4 items-center gap-2 opacity-70">
          <span className="dot w-[0.45rem] h-[0.45rem] bg-[#21c45d]" />
          {me.status}
        </div>
        <div className="col-span-6 md:col-span-6 lg:col-span-2 justify-self-end">
          <button onClick={() => scrollToId('talk')} className="btn !min-h-9 !px-4">
            <Roll>Let’s talk</Roll>
          </button>
        </div>
      </div>
    </header>
  )
}

// ------------------------------------------------------------ section pill
const LINKS: { id: ChapterId; label: string; covers: ChapterId[] }[] = [
  { id: 'hello', label: 'About', covers: ['hello', 'work'] },
  { id: 'builds', label: 'Work', covers: ['builds'] },
  { id: 'stack', label: 'Stack', covers: ['stack'] },
  { id: 'lab', label: 'Lab', covers: ['lab'] },
  { id: 'play', label: 'Play', covers: ['play'] },
  { id: 'talk', label: 'Contact', covers: ['talk'] },
]

export function Nav() {
  const chapter = useApp((s) => s.chapter)
  const show = chapter !== 'door'
  return (
    <AnimatePresence>
      {show && (
        <motion.nav
          aria-label="Sections"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', bounce: 0.2, visualDuration: 0.45 }}
          className="fixed z-50 left-1/2 -translate-x-1/2 max-w-[calc(100vw-16px)]"
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 14px)' }}
        >
          <ul
            className="no-bar m-0 list-none flex items-center gap-0.5 p-1 rounded-full overflow-x-auto"
            style={{ background: 'color-mix(in srgb, var(--fg) 92%, transparent)', color: 'var(--bg)', backdropFilter: 'blur(12px)', boxShadow: '0 12px 30px -10px rgba(0,0,0,.45)' }}
          >
            {LINKS.map((l) => {
              const on = l.covers.includes(chapter)
              return (
                <li key={l.id} className="relative">
                  {on && (
                    <motion.span
                      layoutId="nav-on"
                      className="absolute inset-0 rounded-full"
                      style={{ background: 'var(--bg)' }}
                      transition={{ type: 'spring', bounce: 0.18, visualDuration: 0.4 }}
                    />
                  )}
                  <button
                    onClick={() => scrollToId(l.id)}
                    aria-current={on ? 'true' : undefined}
                    className="relative h-10 px-2.5 sm:px-3.5 bg-transparent border-0 text-[0.8125rem] font-[560] transition-colors duration-300"
                    style={{ color: on ? 'var(--fg)' : 'inherit' }}
                  >
                    {l.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
