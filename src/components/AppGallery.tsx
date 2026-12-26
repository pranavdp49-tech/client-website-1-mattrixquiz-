import { motion } from 'framer-motion';
import { APP_GALLERY } from '../data/demoData';

export function AppGallery() {
  return (
    <section id="features" className="relative px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#34E0A1]/25 bg-[#11241D]/80 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#34E0A1] backdrop-blur-md">
            Inside MatrixQuiz
          </p>
          <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
            Designed for calm, focused{' '}
            <span className="text-gradient-mint">late-night study</span>
          </h2>
          <p className="mt-3 text-base text-[#9EB9AC]">
            Real screens straight from the Android build launching on Google Play.
          </p>
        </div>

        {/* Balanced 3-col bento gallery with sleek dark phone frames */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {APP_GALLERY.map((shot, idx) => (
            <motion.div
              key={shot.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: (idx % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className="card-lux group flex flex-col items-center overflow-hidden rounded-[2rem] p-5"
            >
              {/* Soft spotlight behind phone */}
              <div className="pointer-events-none absolute top-10 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-[#34E0A1]/10 blur-3xl transition-opacity duration-500 group-hover:bg-[#34E0A1]/20" />

              {/* Sleek titanium dark phone frame */}
              <div className="relative w-full max-w-[235px] overflow-hidden rounded-[2rem] border-[6px] border-[#0A1310] bg-[#0A1310] shadow-[0_24px_60px_rgba(0,0,0,0.68)] ring-1 ring-white/10">
                {/* Subtle camera notch pill */}
                <div className="pointer-events-none absolute top-2 left-1/2 z-10 h-3 w-12 -translate-x-1/2 rounded-full bg-[#060C09]/90 ring-1 ring-white/5" />
                <img
                  src={shot.src}
                  alt={shot.title}
                  loading="lazy"
                  className="aspect-[908/1866] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />
                {/* Subtle top glass reflection */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-white/[0.06]" />
              </div>

              <div className="relative z-10 mt-5 text-center">
                <h3 className="text-base font-bold tracking-tight text-white">{shot.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9EB9AC]">{shot.subtitle}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
