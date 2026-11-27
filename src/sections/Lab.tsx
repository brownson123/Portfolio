import { AsciiBloom } from '../components/AsciiBloom'
import { Reveal, SectionHead, Words } from '../components/ui'

export function Lab() {
  return (
    <section id="lab" data-chapter="lab" className="wrap pt-24 lg:pt-32 pb-24 lg:pb-36">
      <SectionHead label="Lab" n="05" />
      <div className="grid12 gap-y-10 mt-10 lg:mt-14 items-start">
        <div className="col-span-12 lg:col-span-5 lg:sticky lg:top-24">
          <h2 className="display m-0 text-[clamp(3rem,5.8vw,6.25rem)]">
            <Words text="Flowers, but make them *text.*" />
          </h2>
          <Reveal>
            <p className="m-0 mt-8 text-[1.0625rem] leading-[1.55] opacity-80 max-w-[30rem]">
              A side project. Each bouquet is traced from a photo into a grid of coloured characters. It started as a Python script, and I ported it to WebGL for this page.
            </p>
            <p className="m-0 mt-4 text-[0.875rem] opacity-55">Move across it to blow on them. Tap to regrow.</p>
          </Reveal>
        </div>
        <div className="col-span-12 lg:col-span-7 min-w-0">
          <AsciiBloom />
        </div>
      </div>
    </section>
  )
}
