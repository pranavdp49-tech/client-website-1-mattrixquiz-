import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  FolderKanban,
  Mic,
  Target,
  WifiOff,
  Play,
  ScanLine,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { SITE_CONFIG } from './config/siteConfig';
import { FAQ_ITEMS } from './data/demoData';
import { Navbar } from './components/Navbar';
import { CountdownBadge } from './components/CountdownBadge';
import { InteractiveFlashcard } from './components/InteractiveFlashcard';
import { ImportEngineDemo } from './components/ImportEngineDemo';
import { AppGallery } from './components/AppGallery';
import { QuickPracticeWidget } from './components/QuickPracticeWidget';
import { PricingSection } from './components/PricingSection';
import { WaitlistModal } from './components/WaitlistModal';
import { LegalPage, type LegalRoute } from './components/LegalPages';

type Route = 'home' | LegalRoute;

function getRouteFromHash(): Route {
  const hash = window.location.hash.replace('#/', '').replace('#', '');
  if (hash === 'privacy' || hash === 'terms' || hash === 'delete-account' || hash === 'support') {
    return hash;
  }
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => getRouteFromHash());
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistSource, setWaitlistSource] = useState<string | undefined>(undefined);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const onHash = () => setRoute(getRouteFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (next: Route) => {
    setRoute(next);
    window.location.hash = next === 'home' ? '' : `#/${next}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openWaitlist = (source?: string) => {
    setWaitlistSource(source);
    setWaitlistOpen(true);
  };

  return (
    <div className="relative min-h-screen overflow-x-clip text-[#F2F7F4]">
      {/* Subtle background grid */}
      <div className="bg-study-grid pointer-events-none fixed inset-0 opacity-25" />

      <Navbar
        activeRoute={route}
        onNavigateHome={() => navigate('home')}
        onOpenWaitlist={openWaitlist}
      />

      {route !== 'home' ? (
        <main className="relative z-10">
          <LegalPage route={route} onBack={() => navigate('home')} />
        </main>
      ) : (
        <main className="relative z-10">
          {/* HERO */}
          <section className="px-4 pt-28 pb-16 sm:pt-36 sm:pb-24">
            <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
              {/* Left Copy */}
              <div>
                <CountdownBadge />

                <motion.h1
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45 }}
                  className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
                >
                  Turn your notes into a complete{' '}
                  <span className="text-[#34E0A1]">AI study kit.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.08 }}
                  className="mt-5 max-w-xl text-base leading-relaxed text-[#A7C0B4] sm:text-lg"
                >
                  Scan textbook pages, drop images, upload Docx files, or paste raw notes.{' '}
                  <strong className="font-semibold text-white">MatrixQuiz</strong> instantly builds
                  swipeable flashcards, adaptive MCQ quizzes, and Smart Notes in a calm, distraction-free
                  dark workspace.
                </motion.p>

                {/* Primary CTAs */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.14 }}
                  className="mt-8 flex flex-wrap items-center gap-3.5"
                >
                  {SITE_CONFIG.isLive ? (
                    <a
                      href={SITE_CONFIG.playStoreUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2.5 rounded-full bg-[#34E0A1] px-7 py-3.5 text-sm font-extrabold text-[#062015] shadow-[0_10px_30px_rgba(52,224,161,0.28)] transition hover:scale-[1.02] hover:bg-[#4FF0B5]"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Get it on Google Play
                    </a>
                  ) : (
                    <button
                      onClick={() => openWaitlist('hero_primary')}
                      className="inline-flex items-center gap-2.5 rounded-full bg-[#34E0A1] px-7 py-3.5 text-sm font-extrabold text-[#062015] shadow-[0_10px_30px_rgba(52,224,161,0.28)] transition hover:scale-[1.02] hover:bg-[#4FF0B5]"
                    >
                      Join Launch Waitlist
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}

                  <a
                    href="#pricing"
                    className="inline-flex items-center gap-2 rounded-full border border-[#264A3B] bg-[#13261F]/90 px-6 py-3.5 text-sm font-bold text-[#DCEAE3] transition hover:border-[#34E0A1]/50 hover:text-white"
                  >
                    See Plans &amp; Paywall
                  </a>
                </motion.div>

                {/* Micro feature highlights */}
                <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
                  {[
                    { icon: ScanLine, label: '4 Import Modes', sub: 'Scan · Img · Docx · Paste' },
                    { icon: Sparkles, label: '3 Free / Day', sub: 'AI Study Kits' },
                    { icon: BookOpen, label: 'Smart Notes', sub: 'Auto Summaries' },
                  ].map(({ icon: Icon, label, sub }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-[#1E3A2E] bg-[#0F211B]/80 p-3.5"
                    >
                      <Icon className="h-4 w-4 text-[#34E0A1]" />
                      <p className="mt-2 text-xs font-bold text-white">{label}</p>
                      <p className="mt-0.5 text-[10px] text-[#83A193]">{sub}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Interactive Flashcard */}
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <InteractiveFlashcard />
              </motion.div>
            </div>
          </section>

          {/* 4-WAY IMPORT DEMO */}
          <ImportEngineDemo />

          {/* BENTO HIGHLIGHTS (Echoing Focus Areas & Library from screenshots) */}
          <section className="px-4 py-12">
            <div className="mx-auto grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-3xl border border-[#E5B94C]/35 bg-[#211C0D]/80 p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5B94C]/15 text-[#F0C65B]">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">Focus Areas</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C9BA8D]">
                  Automatically flags tricky terms like Chemical Thermo &amp; Design Principles so you
                  review what matters most.
                </p>
              </div>

              <div className="rounded-3xl border border-[#264A3B] bg-[#13261F] p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#34E0A1]/15 text-[#34E0A1]">
                  <FolderKanban className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">Organized Folders</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9EB9AC]">
                  Color-coded subject folders for Chemistry, Physics, and Mathematics with drag-and-drop
                  reordering.
                </p>
              </div>

              <div className="rounded-3xl border border-[#264A3B] bg-[#13261F] p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#34E0A1]/15 text-[#34E0A1]">
                  <Mic className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">Smart Notes + Voice</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9EB9AC]">
                  Clean bullet summaries paired with every deck, plus a focused editor with voice
                  dictation support.
                </p>
              </div>

              <div className="rounded-3xl border border-[#264A3B] bg-[#13261F] p-5">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#34E0A1]/15 text-[#34E0A1]">
                  <WifiOff className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white">Built for Commutes</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9EB9AC]">
                  Smooth Android performance, audio readout for hands-free revision, and offline-ready
                  saved decks.
                </p>
              </div>
            </div>
          </section>

          {/* REAL APP SCREENSHOT GALLERY */}
          <AppGallery />

          {/* INTERACTIVE QUICK PRACTICE */}
          <QuickPracticeWidget onOpenWaitlist={openWaitlist} />

          {/* PRICING & PAYWALL SECTION */}
          <PricingSection onOpenWaitlist={openWaitlist} />

          {/* FAQ */}
          <section id="faq" className="px-4 py-20 sm:py-24">
            <div className="mx-auto max-w-3xl">
              <div className="mb-10 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-[#34E0A1]">FAQ</p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Common questions
                </h2>
              </div>

              <div className="space-y-3">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="overflow-hidden rounded-2xl border border-[#264A3B] bg-[#11231C]"
                    >
                      <button
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white hover:bg-[#152B22]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#34E0A1] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <p className="border-t border-[#1D3A2E] px-5 py-4 text-sm leading-relaxed text-[#A3BDB1]">
                              {item.a}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* FINAL LAUNCH CTA BANNER */}
          <section className="px-4 pb-24">
            <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2.5rem] border border-[#2E5E4B] bg-gradient-to-br from-[#16382B] via-[#0F231C] to-[#0A1712] p-8 shadow-[0_28px_80px_rgba(0,0,0,0.55)] sm:p-12">
              <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#34E0A1]/15 blur-3xl" />

              <div className="relative flex flex-col items-center justify-between gap-8 md:flex-row">
                <div className="max-w-xl text-center md:text-left">
                  <div className="mb-4 inline-flex items-center gap-2">
                    <img
                      src="/fox-avatar.png"
                      alt="MatrixQuiz fox mascot"
                      className="h-10 w-10 rounded-full ring-2 ring-[#34E0A1]/50"
                    />
                    <span className="text-sm font-bold text-[#34E0A1]">
                      Built by {SITE_CONFIG.creatorName}
                    </span>
                  </div>
                  <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                    Ready to study smarter when we drop on Google Play?
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#B2C9BD] sm:text-base">
                    Lock in early access today. You&apos;ll get the Play Store link on launch day
                    plus our Founding Member Pro pricing reveal before anyone else.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:justify-start">
                    {SITE_CONFIG.isLive ? (
                      <a
                        href={SITE_CONFIG.playStoreUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#34E0A1] px-7 py-3.5 text-sm font-extrabold text-[#062015] hover:bg-[#4FF0B5]"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        Download on Google Play
                      </a>
                    ) : (
                      <button
                        onClick={() => openWaitlist('final_banner')}
                        className="inline-flex items-center gap-2 rounded-full bg-[#34E0A1] px-7 py-3.5 text-sm font-extrabold text-[#062015] transition hover:bg-[#4FF0B5]"
                      >
                        Join Launch Waitlist
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => navigate('support')}
                      className="rounded-full border border-[#2C5645] bg-[#0F211B] px-6 py-3.5 text-sm font-bold text-[#DCEAE3] hover:border-[#34E0A1]/50"
                    >
                      Contact Creator
                    </button>
                  </div>
                </div>

                {/* Google Play Launch Card */}
                <div className="flex w-full max-w-[230px] flex-col items-center rounded-3xl border border-[#2B5343] bg-[#0B1914]/90 p-5 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#34E0A1]/15 text-[#34E0A1]">
                    <Play className="h-8 w-8 fill-current" />
                  </div>
                  <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#E5B94C]">
                    {SITE_CONFIG.isLive ? 'Available Now' : 'Launching Soon'}
                  </p>
                  <p className="mt-1 text-base font-extrabold text-white">Google Play</p>
                  <p className="mt-1 text-[11px] text-[#8AA799]">
                    Android 8.0+ · Free to start
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-[#1C362C] bg-[#08120E] px-4 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <img
              src="/fox-avatar.png"
              alt="MatrixQuiz"
              className="h-7 w-7 rounded-full ring-1 ring-[#34E0A1]/40"
            />
            <span className="text-sm font-extrabold text-white">
              Matrix<span className="text-[#34E0A1]">Quiz</span>
            </span>
            <span className="text-xs text-[#6F8E80]">© 2026 {SITE_CONFIG.creatorName}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold text-[#9EB9AC]">
            <button onClick={() => navigate('privacy')} className="hover:text-[#34E0A1]">
              Privacy Policy
            </button>
            <button onClick={() => navigate('terms')} className="hover:text-[#34E0A1]">
              Terms of Service
            </button>
            <button onClick={() => navigate('delete-account')} className="hover:text-[#34E0A1]">
              Delete Account
            </button>
            <button onClick={() => navigate('support')} className="hover:text-[#34E0A1]">
              Support
            </button>
          </div>
        </div>
      </footer>

      <WaitlistModal
        open={waitlistOpen}
        onClose={() => setWaitlistOpen(false)}
        source={waitlistSource}
      />
    </div>
  );
}
