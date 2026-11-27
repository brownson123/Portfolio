import { SkillGraph } from '../components/SkillGraph'
import { Reveal, SectionHead, Words } from '../components/ui'
import { graph } from '../data/content'

export function Stack() {
  return (
    <section id="stack" data-chapter="stack" className="wrap pt-24 lg:pt-32 pb-24 lg:pb-36">
      <SectionHead label="Stack" n="04" />
      <div className="grid12 gap-y-6 mt-10 lg:mt-14 mb-10 lg:mb-14 items-end">
        <h2 className="col-span-12 lg:col-span-9 display m-0 text-[clamp(3rem,7.8vw,8.25rem)] max-w-[14ch]">
          <Words text="Everything I’ve built, *connected.*" />
        </h2>
        <p className="col-span-12 lg:col-span-3 m-0 text-[1.0625rem] leading-snug opacity-70">Tap anything to see where I used it. Drag the dots around if you like.</p>
      </div>
      <SkillGraph />
      <div className="grid md:grid-cols-2 gap-[var(--gutter)] mt-10">
        <Reveal>
          <div className="hair-t pt-4">
            <div className="meta opacity-60 mb-4">Also comfortable with</div>
            <div className="flex flex-wrap gap-1.5">
              {graph.also.map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="hair-t pt-4">
            <div className="meta opacity-60 mb-4">Certificates · MongoDB · March 2026</div>
            <ul className="list-none m-0 p-0 space-y-2">
              {graph.receipts.map((r) => (
                <li key={r} className="flex gap-3 items-center">
                  <span className="w-3 h-px bg-current opacity-60" aria-hidden />
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
