import { AnimatePresence, motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { Halftone } from '../components/Halftone'
import { ArrowUR, Reveal, Roll, SectionHead } from '../components/ui'
import { me } from '../data/content'
import { scrollToId } from '../lib/scroll'
import { haptic } from '../lib/util'

export function Talk() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    try {
      const res = await fetch(me.formspree, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(e.currentTarget),
      })
      if (!res.ok) throw new Error(String(res.status))
      setState('sent')
      haptic([10, 40, 10])
    } catch {
      setState('error')
    }
  }

  const links = [
    ['Email', `mailto:${me.email}`, me.email],
    ['LinkedIn', me.linkedin, 'in/omotoyeb'],
    ['GitHub', me.github, 'brownson123'],
    ...(me.resume ? [['Résumé', me.resume, 'PDF']] : []),
  ] as const

  return (
    <section id="talk" data-chapter="talk" className="relative pt-24 lg:pt-32 overflow-hidden">
      <div className="wrap">
        <SectionHead label="Contact" n="07" />
        <div className="mt-12 lg:mt-20">
          <Halftone single="LET’S TALK" stacked={['LET’S', 'TALK']} ink="#f1f0ec" plate="#2337ff" label="Let’s talk" maxHeight={0.4} />
        </div>
      </div>

      <div className="wrap grid12 gap-y-12 mt-14 lg:mt-24 pb-24">
        <div className="col-span-12 lg:col-span-5">
          <Reveal>
            <p className="lede text-[clamp(1.75rem,2.8vw,2.75rem)] mt-0 mb-0">
              Looking for a co-op or an internship, and happy to talk about anything I&rsquo;ve built here.
            </p>
          </Reveal>
          <ul className="list-none m-0 p-0 mt-10 hair-b">
            {links.map(([label, href, note]) => (
              <li key={label} className="hair-t">
                <a
                  href={href}
                  target={href.startsWith('mailto') ? undefined : '_blank'}
                  rel="noreferrer"
                  className="group flex items-center justify-between py-4 no-underline"
                >
                  <span className="title text-[1.75rem]">
                    <Roll>{label}</Roll>
                  </span>
                  <span className="flex items-center gap-2.5 text-[0.875rem] opacity-65 group-hover:opacity-100 transition-opacity">
                    {note}
                    <ArrowUR className="w-3 h-3 transition-transform duration-500 group-hover:rotate-45" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <Reveal>
            <div className="relative rounded-[10px] bg-[#f1f0ec] text-[#0c0c0c]" style={{ ['--fg' as string]: '#0c0c0c', ['--bg' as string]: '#f1f0ec', ['--accent' as string]: '#2337ff' }}>
              <AnimatePresence mode="wait" initial={false}>
                {state === 'sent' ? (
                  <motion.div key="sent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 lg:px-8 py-20 text-center" role="status">
                    <motion.div
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', bounce: 0.45, visualDuration: 0.4 }}
                      className="inline-grid place-items-center w-16 h-16 rounded-full bg-[#2337ff] text-white"
                      aria-hidden
                    >
                      <svg viewBox="0 0 24 24" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                    </motion.div>
                    <p className="title text-[1.75rem] mt-7 mb-0">Got it. I&rsquo;ll reply soon.</p>
                  </motion.div>
                ) : (
                  <motion.form key="form" exit={{ opacity: 0 }} onSubmit={submit} className="px-6 lg:px-8 pt-7 lg:pt-8 pb-7 lg:pb-8">
                    <div className="meta opacity-55 mb-5">Send a message</div>
                    <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
                    <div className="grid sm:grid-cols-2 gap-x-6">
                      <Field label="Your name" name="name" required autoComplete="name" />
                      <Field label="Your email" name="email" type="email" required autoComplete="email" />
                    </div>
                    <label className="block mt-5">
                      <span className="text-[0.8125rem] font-[560] opacity-65">Message</span>
                      <textarea
                        name="message"
                        required
                        rows={4}
                        placeholder="Hey Brownson…"
                        className="block w-full mt-1.5 bg-transparent border-0 border-b border-black/25 focus:border-[#2337ff] outline-none py-2 text-[16px] resize-none placeholder:text-black/35 transition-colors"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-3 mt-7">
                      <button type="submit" disabled={state === 'sending'} className="btn disabled:opacity-60">
                        <Roll>{state === 'sending' ? 'Sending…' : 'Send it'}</Roll>
                        <ArrowUR />
                      </button>
                      {state === 'error' && (
                        <p className="text-[0.875rem] m-0 text-[#c41d1d]" role="alert">
                          That didn&rsquo;t send. <a className="underline" href={`mailto:${me.email}`}>Email me instead.</a>
                        </p>
                      )}
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>

      <footer className="wrap grid12 gap-y-2 pt-5 pb-[88px] text-[0.8125rem] hair-t">
        <span className="col-span-12 sm:col-span-4">© 2026 {me.name}</span>
        <span className="col-span-12 sm:col-span-5 opacity-60">React, Motion, WebGL, and a small game.</span>
        <button onClick={() => scrollToId('door')} className="col-span-12 sm:col-span-3 sm:justify-self-end justify-self-start bg-transparent border-0 p-0 text-current text-[0.8125rem] font-[560]">
          <Roll>Back to top ↑</Roll>
        </button>
      </footer>
    </section>
  )
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block mt-4 sm:mt-0">
      <span className="text-[0.8125rem] font-[560] opacity-65">{label}</span>
      <input
        {...props}
        className="block w-full mt-1.5 bg-transparent border-0 border-b border-black/25 focus:border-[#2337ff] outline-none py-2 text-[16px] transition-colors"
      />
    </label>
  )
}
