import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { RoleToy, ThemeToy, TravelToy } from '../components/toys'
import { ArrowUR, Reveal, Roll, SectionHead, Words } from '../components/ui'
import { me, moreBuilds, projects, type Build, type Project } from '../data/content'
import { scrollToId } from '../lib/scroll'
import { setOverlay } from '../lib/state'
import { asset, reducedMotion } from '../lib/util'

const TOYS: Record<string, ReactNode> = {
  medicare: <RoleToy />,
  budget: <ThemeToy />,
  travel: <TravelToy />,
}

// Projects with screens get the big panels; the rest sit together under Also built.
const big = projects.filter((p) => p.shots?.length)
const small: Build[] = [...projects.filter((p) => !p.shots?.length), ...moreBuilds]
const all: Build[] = [...big, ...small]

// Colours for the index preview of builds that have no screenshots.
const CARD: Record<string, { bg: string; fg: string }> = {
  station: { bg: '#050a1f', fg: '#eef2ff' },
  sidequest: { bg: '#8ecbff', fg: '#0c0c0c' },
  nexus: { bg: '#0c0c0c', fg: '#f1f0ec' },
  casino: { bg: '#0b3d2a', fg: '#eaf7ef' },
  heroes: { bg: '#e7e2ff', fg: '#1a1250' },
}

const year = (b: Build) => b.chips.join(' ').match(/20\d\d/)?.[0] ?? '—'
const anchor = (b: Build) => (big.includes(b as Project) ? `p-${b.id}` : `b-${b.id}`)

/** Award, event and date, as a row of chips. */
function Chips({ build }: { build: Build }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {build.award && (
        <span className="chip" style={{ background: 'var(--fg)', color: 'var(--bg)', borderColor: 'var(--fg)' }}>
          ★ {build.award}
        </span>
      )}
      {build.chips.map((c) => (
        <span key={c} className="chip">
          {c}
        </span>
      ))}
    </div>
  )
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="list-none m-0 p-0 space-y-2.5 leading-[1.5]">
      {items.map((b) => (
        <li key={b} className="flex gap-3">
          <span className="mt-[0.72em] w-3 h-px bg-current opacity-60 shrink-0" aria-hidden />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  )
}

/** Learn more, source code and screens. Private repos get a way to ask for access. */
function Links({ build, solid }: { build: Build; solid?: boolean }) {
  const code = build.privateCode ? `mailto:${me.email}?subject=${encodeURIComponent(`Code access: ${build.title}`)}` : null
  const links = build.links ?? []
  return (
    <div className="flex flex-wrap gap-2">
      {build.play && (
        <button onClick={() => setOverlay({ game: true })} className="btn">
          <Roll>Play it</Roll>
        </button>
      )}
      {links.map((l, i) => (
        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={`btn ${solid && i === 0 && !build.play ? '' : 'btn-ghost'}`}>
          <Roll>{l.label}</Roll>
          <ArrowUR />
        </a>
      ))}
      {build.shots?.length ? (
        <button onClick={() => setOverlay({ sheet: build.id })} className={`btn ${solid && !links.length ? '' : 'btn-ghost'}`}>
          <Roll>See the screens</Roll>
        </button>
      ) : null}
      {code && (
        <a href={code} className={`btn ${solid && !links.length && !build.shots?.length ? '' : 'btn-ghost'}`}>
          <Roll>Code on request</Roll>
        </a>
      )}
    </div>
  )
}

// ------------------------------------------------------------ index
function Preview({ build, z }: { build: Build; z: number }) {
  const p = build as Project
  const shot = p.shots?.[0]
  const c = shot ? { bg: p.bg, fg: p.fg } : CARD[build.id] ?? { bg: '#0c0c0c', fg: '#f1f0ec' }
  return (
    <motion.div
      key={build.id}
      className="absolute inset-0 flex items-center justify-center"
      style={{ background: c.bg, color: c.fg, zIndex: z }}
      initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.7, 0, 0.2, 1] }}
    >
      {shot ? (
        <motion.img
          src={asset(shot.src)}
          alt=""
          className="w-[86%] rounded-[4px] shadow-[0_24px_60px_-24px_rgba(0,0,0,.55)]"
          initial={{ scale: 1.08, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        />
      ) : (
        <div className="px-8 text-center">
          <div className={`display text-[clamp(2.5rem,4.6vw,4.75rem)] ${build.id === 'sidequest' ? 'pixel !tracking-normal !font-normal' : ''}`}>{build.title}</div>
          <div className="meta mt-4 opacity-70">{build.chips[0]}</div>
        </div>
      )}
    </motion.div>
  )
}

function Index() {
  const [{ active, z }, set] = useState({ active: all[0], z: 0 })
  // Each new preview wipes in over the last one.
  const setActive = (b: Build) => b !== active && set({ active: b, z: z + 1 })
  return (
    <div className="grid12 mt-12 lg:mt-20 items-start">
      <ol className="col-span-12 lg:col-span-7 list-none m-0 p-0 hair-b">
        {all.map((b, i) => (
          <li key={b.id}>
            <a
              href={`#${anchor(b)}`}
              onClick={(e) => {
                e.preventDefault()
                scrollToId(anchor(b))
              }}
              onPointerEnter={() => setActive(b)}
              onFocus={() => setActive(b)}
              className="group hair-t grid grid-cols-[2.25rem_1fr_auto] sm:grid-cols-[3rem_1fr_11rem_3.5rem] items-baseline gap-x-3 py-4 lg:py-5 no-underline"
            >
              <span className="num opacity-50">{String(i + 1).padStart(2, '0')}</span>
              <span className="title text-[clamp(1.5rem,2.6vw,2.5rem)] transition-[transform,color] duration-500 ease-[var(--ease)] group-hover:translate-x-2" style={{ color: active === b ? 'var(--accent)' : undefined }}>
                {b.title}
                {b.award && <span className="align-super text-[0.4em] ml-2 font-[560] tracking-normal opacity-80">★ {b.award}</span>}
              </span>
              <span className="hidden sm:block text-[0.8125rem] opacity-60 truncate">{b.chips[0]}</span>
              <span className="num opacity-60 text-right">{year(b)}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="hidden lg:block lg:col-span-5 sticky top-24">
        <div className="relative aspect-[4/3.2] overflow-hidden rounded-[6px]">
          <AnimatePresence initial={false}>
            <Preview key={active.id} build={active} z={z} />
          </AnimatePresence>
        </div>
        <div className="flex justify-between mt-2.5 text-[0.75rem] opacity-60">
          <span>{active.title}</span>
          <span>{active.chips.join(' · ')}</span>
        </div>
      </div>
    </div>
  )
}

// ------------------------------------------------------------ showcase panels
function ProjectCard({ project, index, total }: { project: Project; index: number; total: number }) {
  const shell = useRef<HTMLElement>(null)
  // Tall panels on phones stick by their bottom edge, so you can read the whole thing first.
  useEffect(() => {
    const el = shell.current!
    const fit = () => {
      el.style.top = `${Math.min(0, innerHeight - el.offsetHeight)}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    addEventListener('resize', fit)
    return () => {
      ro.disconnect()
      removeEventListener('resize', fit)
    }
  }, [])

  // As the next panel slides over, this one settles back.
  const last = reducedMotion() || index === total - 1
  const { scrollYProgress } = useScroll({ target: shell, offset: ['end end', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], last ? [1, 1] : [1, 0.94])
  const shade = useTransform(scrollYProgress, [0, 1], last ? [0, 0] : [0, 0.35])

  return (
    <motion.article
      ref={shell}
      id={`p-${project.id}`}
      data-chapter="builds"
      data-bg={project.bg}
      data-fg={project.fg}
      data-accent={project.accent}
      className="sticky top-0 min-h-[100svh] rounded-t-[20px] lg:rounded-t-[28px] overflow-hidden origin-top will-change-transform"
      style={{ background: project.bg, color: project.fg, scale, ['--fg' as string]: project.fg, ['--bg' as string]: project.bg, ['--accent' as string]: project.accent }}
    >
      <div className="wrap pt-20 lg:pt-24 pb-24 lg:pb-14 min-h-[100svh] flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="num">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
          <Chips build={project} />
        </div>
        <h3 className="display m-0 mt-6 lg:mt-8 text-[clamp(3.25rem,9.5vw,10rem)]">{project.title}</h3>
        <div className="grid12 gap-y-10 mt-8 lg:mt-12 flex-1 items-end">
          <div className="col-span-12 lg:col-span-4">
            <Bullets items={project.bullets} />
            {project.credits && <p className="text-[0.875rem] mt-5 mb-0 opacity-70">{project.credits}</p>}
            <div className="mt-7">
              <Links build={project} solid />
            </div>
          </div>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6 min-w-0">{TOYS[project.id]}</div>
        </div>
      </div>
      <motion.div aria-hidden className="absolute inset-0 pointer-events-none bg-black" style={{ opacity: shade }} />
    </motion.article>
  )
}

export function Builds() {
  return (
    <section id="builds" data-chapter="builds">
      <div className="wrap pt-24 lg:pt-32 pb-24 lg:pb-36">
        <SectionHead label="Selected work" n="03" aside={<span className="hidden sm:inline opacity-60 normal-case tracking-normal font-[480]">{all.length} builds</span>} />
        <h2 className="display m-0 mt-10 lg:mt-14 text-[clamp(3rem,8.2vw,8.75rem)] max-w-[13ch]">
          <Words text="Things I’ve built, and you can *poke* them." />
        </h2>
        <Index />
      </div>

      <div className="relative">
        {big.map((p, i) => (
          <ProjectCard key={p.id} project={p} index={i} total={big.length} />
        ))}
      </div>

      <div
        className="relative z-10 rounded-t-[20px] lg:rounded-t-[28px] -mt-5"
        style={{ background: '#0c0c0c', color: '#f1f0ec', ['--fg' as string]: '#f1f0ec', ['--bg' as string]: '#0c0c0c', ['--accent' as string]: '#8c98ff' }}
        data-chapter="builds"
        data-bg="#0c0c0c"
        data-fg="#f1f0ec"
        data-accent="#8c98ff"
      >
        <div className="wrap pt-20 lg:pt-28 pb-24 lg:pb-32">
          <SectionHead label="Also built" n={String(small.length).padStart(2, '0')} />
          <div className="grid md:grid-cols-2 gap-x-[var(--gutter)] mt-6">
            {small.map((b, i) => (
              <Reveal key={b.id} className="md:last:odd:col-span-2">
                <article id={`b-${b.id}`} className="h-full flex flex-col hair-b py-8 lg:py-10 scroll-mt-20">
                  <div className="flex items-start justify-between gap-4">
                    <Chips build={b} />
                    <span className="num opacity-50 pt-1">{String(big.length + i + 1).padStart(2, '0')}</span>
                  </div>
                  <h4 className="title m-0 mt-6 text-[clamp(2rem,3.4vw,3.25rem)]">{b.title}</h4>
                  <div className="mt-5 mb-6 text-[0.9375rem] opacity-85 max-w-[56ch]">
                    <Bullets items={b.bullets} />
                  </div>
                  {b.credits && <p className="text-[0.875rem] mt-0 mb-5 opacity-60">{b.credits}</p>}
                  <div className="mt-auto">
                    <Links build={b} />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
