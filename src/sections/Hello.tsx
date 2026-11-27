import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { SectionHead, Words } from '../components/ui'
import { hello, me } from '../data/content'
import { asset, reducedMotion } from '../lib/util'

export function Hello() {
  const photo = me.photos.hello
  const frame = useRef<HTMLDivElement>(null)
  // The photo starts as a two-ink print and develops into colour once it's in view.
  const seen = useInView(frame, { once: true, amount: 0.6 })
  const developed = seen || reducedMotion()

  return (
    <section id="hello" data-chapter="hello" className="wrap pt-24 lg:pt-32 pb-24 lg:pb-36">
      <SectionHead label="About" n="01" />
      <div className="grid12 gap-y-10 mt-10 lg:mt-16 items-end">
        {photo && (
          <div className="col-span-12 sm:col-span-7 lg:col-span-4">
            <div ref={frame} className="relative overflow-hidden rounded-[4px] aspect-[4/5] bg-[#d9d8d3]">
              <img src={asset(photo)} alt={me.photos.helloAlt} className="absolute inset-0 w-full h-full object-cover" />
              <motion.div
                aria-hidden
                className="absolute inset-0"
                initial={false}
                animate={{ opacity: developed ? 0 : 1 }}
                transition={{ duration: 1.4, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <img src={asset(photo)} alt="" className="absolute inset-0 w-full h-full object-cover grayscale contrast-125" />
                <div className="absolute inset-0 mix-blend-screen bg-[#2337ff]" />
              </motion.div>
            </div>
            <div className="flex justify-between mt-2.5 text-[0.75rem] opacity-60">
              <span>{me.name}</span>
              <span>{me.location}</span>
            </div>
          </div>
        )}
        <div className={photo ? 'col-span-12 lg:col-span-7 lg:col-start-6' : 'col-span-12'}>
          <h2 className="display m-0 text-[clamp(3.25rem,9vw,9.5rem)]">
            <Words text={hello.title} />
          </h2>
          <p className="lede m-0 mt-8 lg:mt-10 text-[clamp(1.5rem,2.9vw,2.9rem)] max-w-[22ch]">
            <Words text={`${hello.body} *${hello.passion}*`} delay={0.1} />
          </p>
        </div>
      </div>
    </section>
  )
}
