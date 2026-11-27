import { Reveal, SectionHead, Words } from '../components/ui'
import { work } from '../data/content'

export function Work() {
  return (
    <section id="work" data-chapter="work" className="wrap pt-24 lg:pt-32 pb-28 lg:pb-40">
      <SectionHead label="Experience" n="02" />
      <h2 className="display m-0 mt-10 lg:mt-14 text-[clamp(3.25rem,11vw,11.5rem)]">
        <Words text="Experience" />
      </h2>

      <div className="mt-14 lg:mt-24">
        {work.map((job, i) => (
          <Reveal key={job.id}>
            <article className="grid12 gap-y-6 hair-t py-8 lg:py-12">
              <div className="col-span-6 lg:col-span-2 num opacity-60 pt-1">0{i + 1}</div>
              <div className="col-span-6 lg:col-span-2 text-right lg:text-left text-[0.875rem] opacity-80 pt-0.5">{job.when}</div>
              <div className="col-span-12 lg:col-span-3">
                <h3 className="title m-0 text-[clamp(1.75rem,2.6vw,2.5rem)]">{job.org}</h3>
                <div className="mt-2.5 text-[0.875rem] opacity-60 max-w-[30ch]">{job.kicker}</div>
              </div>
              <div className="col-span-12 lg:col-span-5">
                <div className="font-[600] text-[1.0625rem]" style={{ color: 'var(--accent)' }}>
                  {job.role}
                </div>
                <ul className="list-none m-0 mt-4 p-0 space-y-3 opacity-85 leading-[1.55]">
                  {job.points.map((p) => (
                    <li key={p} className="flex gap-3">
                      <span className="mt-[0.7em] w-3 h-px bg-current opacity-50 shrink-0" aria-hidden />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
