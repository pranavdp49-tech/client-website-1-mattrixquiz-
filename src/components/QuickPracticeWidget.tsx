import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, XCircle, RotateCcw, HelpCircle, ArrowRight } from 'lucide-react';
import { QUICK_PRACTICE_QUESTIONS } from '../data/demoData';

interface QuickPracticeWidgetProps {
  onOpenWaitlist: (source?: string) => void;
}

export function QuickPracticeWidget({ onOpenWaitlist }: QuickPracticeWidgetProps) {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [score, setScore] = useState(0);

  const isDone = step >= QUICK_PRACTICE_QUESTIONS.length;
  const current = QUICK_PRACTICE_QUESTIONS[step];

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    setSelected(null);
    setShowHint(false);
    setStep((s) => s + 1);
  };

  const handleRestart = () => {
    setStep(0);
    setSelected(null);
    setShowHint(false);
    setScore(0);
  };

  return (
    <section id="practice" className="relative px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#34E0A1]/30 bg-[#13261F] px-3.5 py-1 text-xs font-bold text-[#34E0A1]">
            <Zap className="h-3.5 w-3.5" />
            Quick Practice
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Test drive the <span className="text-[#34E0A1]">quiz experience</span>
          </h2>
          <p className="mt-2.5 text-base text-[#9EB9AC]">
            Three real questions straight from MatrixQuiz&apos;s Organic Chemistry &amp; Modern Physics decks.
          </p>
        </div>

        <div className="rounded-[2rem] border border-[#264A3B] bg-[#11241D] p-5 shadow-[0_24px_70px_rgba(0,0,0,0.5)] sm:p-7">
          {isDone ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-8 text-center"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#34E0A1]/15 text-[#34E0A1]">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h3 className="text-2xl font-extrabold text-white">
                You scored {score} / {QUICK_PRACTICE_QUESTIONS.length}!
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#A6C1B5]">
                Imagine turning your own class notes, PDFs, or textbook photos into instant quizzes
                just like this on your Android phone.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => onOpenWaitlist('quick_practice_done')}
                  className="btn-primary-lux btn-primary-glow group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold"
                >
                  <span>Get MatrixQuiz at Launch</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
                <button
                  onClick={handleRestart}
                  className="btn-glass-lux group inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold"
                >
                  <RotateCcw className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-45" />
                  <span>Retry Quiz</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
              >
                {/* Header */}
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#34E0A1] bg-[#0B1914] text-xs font-extrabold text-[#34E0A1]">
                      {step + 1}/{QUICK_PRACTICE_QUESTIONS.length}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#9EB9AC]">
                      {current.subject}
                    </span>
                  </div>
                  <button
                    onClick={handleRestart}
                    className="btn-glass-lux group inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-45" />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Question */}
                <h3 className="text-xl font-bold leading-snug text-white sm:text-2xl">
                  {current.question}
                </h3>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-widest text-[#7FA091]">
                  Select an answer
                </p>

                {/* Options */}
                <div className="mt-3 space-y-2.5">
                  {current.options.map((opt, idx) => {
                    const isPicked = selected === idx;
                    const isCorrect = idx === current.correctIndex;
                    let cardStyle =
                      'border-[#264A3B] bg-[#152B23] text-[#E6F2EC] hover:border-[#34E0A1]/70 hover:bg-[#1A352B] hover:shadow-[0_8px_24px_-8px_rgba(52,224,161,0.22)]';
                    if (selected !== null) {
                      if (isCorrect) {
                        cardStyle = 'border-[#34E0A1] bg-[#34E0A1]/15 text-white shadow-[0_0_24px_rgba(52,224,161,0.18)]';
                      } else if (isPicked && !isCorrect) {
                        cardStyle = 'border-[#F07C74] bg-[#3D1D22] text-[#FFD7D4]';
                      } else {
                        cardStyle = 'border-[#1C352B] bg-[#10211A] text-[#7A988A] opacity-75';
                      }
                    }

                    return (
                      <motion.button
                        key={opt}
                        onClick={() => handleSelect(idx)}
                        disabled={selected !== null}
                        whileHover={selected === null ? { x: 4 } : undefined}
                        whileTap={selected === null ? { scale: 0.985 } : undefined}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-colors ${cardStyle}`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                            selected !== null && isCorrect
                              ? 'bg-[#34E0A1] text-[#062015]'
                              : selected !== null && isPicked && !isCorrect
                                ? 'bg-[#F07C74] text-[#2A0B0E]'
                                : 'bg-[#203F33] text-[#BFE0D0]'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {selected !== null && isCorrect && (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#34E0A1]" />
                        )}
                        {selected !== null && isPicked && !isCorrect && (
                          <XCircle className="h-5 w-5 shrink-0 text-[#F07C74]" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>

                {/* Hint / Feedback footer */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  {selected === null ? (
                    <button
                      onClick={() => setShowHint((h) => !h)}
                      className="ml-auto inline-flex items-center gap-1.5 text-sm font-bold text-[#34E0A1] hover:underline"
                    >
                      <HelpCircle className="h-4 w-4" />
                      {showHint ? 'Hide hint' : 'Not sure?'}
                    </button>
                  ) : (
                    <div className="flex w-full flex-col gap-3 rounded-2xl border border-[#264A3B] bg-[#0B1914] p-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs leading-relaxed text-[#BBD2C7]">
                        <span
                          className={`mr-1.5 font-bold ${
                            selected === current.correctIndex ? 'text-[#34E0A1]' : 'text-[#F07C74]'
                          }`}
                        >
                          {selected === current.correctIndex ? 'Correct!' : 'Good try!'}
                        </span>
                        {current.explanation}
                      </p>
                      <button
                        onClick={handleNext}
                        className="btn-primary-lux group inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2 text-xs font-extrabold"
                      >
                        <span>{step + 1 === QUICK_PRACTICE_QUESTIONS.length ? 'See Score' : 'Next'}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </button>
                    </div>
                  )}
                </div>

                {showHint && selected === null && (
                  <div className="mt-3 rounded-2xl border border-[#E5B94C]/35 bg-[#261F0E]/70 px-4 py-3 text-xs font-medium text-[#F5D684]">
                    Hint: {current.hint}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </section>
  );
}
