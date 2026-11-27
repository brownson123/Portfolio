import { motion } from 'motion/react'
import { Fragment, type ReactNode } from 'react'
import { reducedMotion } from '../lib/util'

const EASE = [0.2, 0.8, 0.2, 1] as const

/** A short fade up as something scrolls into view. */
export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const still = reducedMotion()
  return (
    <motion.div
      className={className}
      initial={still ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.7, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Words that rise out of their own line as they come into view.
 * Wrap words in *asterisks* to set them in the italic serif.
 */
export function Words({ text, className = '', delay = 0, now = false }: { text: string; className?: string; delay?: number; now?: boolean }) {
  const still = reducedMotion()
  let i = 0
  const parts = text.split('*').flatMap((seg, s) =>
    seg
      .split(' ')
      .filter(Boolean)
      .map((w) => ({ w, serif: s % 2 === 1, i: i++ })),
  )
  // The trigger sits on the whole line: a word hidden below its own mask never counts as "in view".
  return (
    <span className={className}>
      <span className="sr-only">{text.replaceAll('*', '')}</span>
      <motion.span
        aria-hidden
        initial={still ? false : 'hidden'}
        {...(now ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '-6% 0px' } })}
      >
        {parts.map(({ w, serif, i }) => (
          <Fragment key={i}>
            <span className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em] pr-[0.06em] -mr-[0.06em]">
              <motion.span
                className={`inline-block ${serif ? 'serif' : ''}`}
                style={serif ? { color: 'var(--accent)' } : undefined}
                variants={{
                  hidden: { y: '110%' },
                  show: { y: '0%', transition: { duration: 0.9, ease: EASE, delay: delay + i * 0.045 } },
                }}
              >
                {w}
              </motion.span>
            </span>{' '}
          </Fragment>
        ))}
      </motion.span>
    </span>
  )
}

/** Label text that rolls to a copy of itself when its link or button is hovered. */
export function Roll({ children }: { children: string }) {
  return (
    <span className="roll" data-text={children}>
      <span>{children}</span>
    </span>
  )
}

export function ArrowUR({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" />
    </svg>
  )
}

export function ArrowDown({ className = 'w-3 h-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M6 1.5v9M2 6.5l4 4 4-4" />
    </svg>
  )
}

/** Section opener: a label on the left, an index on the right, on a hairline. */
export function SectionHead({ label, n, aside }: { label: string; n: string; aside?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 hair-b pb-3 meta">
      <span className="flex items-center gap-2">
        <span className="dot" style={{ color: 'var(--accent)' }} />
        {label}
      </span>
      <span className="flex items-center gap-4">
        {aside}
        <span className="num opacity-60">({n})</span>
      </span>
    </div>
  )
}
