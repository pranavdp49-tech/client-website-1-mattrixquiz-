import { APP_GALLERY } from '../data/demoData';

export function AppGallery() {
  return (
    <section id="features" className="relative px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#34E0A1]">
            Inside MatrixQuiz
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Designed for calm, focused <span className="text-[#34E0A1]">late-night study</span>
          </h2>
          <p className="mt-3 text-base text-[#9EB9AC]">
            Real screens straight from the Android build launching on Google Play.
          </p>
        </div>

        {/* Horizontal scroll on mobile, balanced 3-col grid on desktop */}
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {APP_GALLERY.map((shot) => (
            <div
              key={shot.title}
              className="group flex flex-col items-center rounded-[2rem] border border-[#264A3B] bg-[#11231C]/80 p-5 transition hover:border-[#34E0A1]/50 hover:bg-[#142A21]"
            >
              {/* Minimal dark phone frame */}
              <div className="relative w-full max-w-[235px] overflow-hidden rounded-[1.8rem] border-[6px] border-[#0A1410] bg-[#0A1410] shadow-[0_18px_45px_rgba(0,0,0,0.55)] ring-1 ring-[#264A3B]">
                <img
                  src={shot.src}
                  alt={shot.title}
                  loading="lazy"
                  className="aspect-[908/1866] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="mt-5 text-center">
                <h3 className="text-base font-bold text-white">{shot.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#9EB9AC]">{shot.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
