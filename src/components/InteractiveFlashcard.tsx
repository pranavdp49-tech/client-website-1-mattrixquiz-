import { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, RotateCcw, Shuffle, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { HERO_FLASHCARDS } from '../data/demoData';

export function InteractiveFlashcard() {
  const [cards, setCards] = useState(HERO_FLASHCARDS);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [learnCount, setLearnCount] = useState(0);
  const [knowCount, setKnowCount] = useState(0);
  const [history, setHistory] = useState<Array<'learn' | 'know'>>([]);

  const isComplete = index >= cards.length;
  const currentCard = cards[index];
  const progress = Math.min(100, Math.round((index / cards.length) * 100));

  const speak = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }
  };

  const handleAnswer = (type: 'learn' | 'know') => {
    if (isComplete) return;
    setFlipped(false);
    setHistory((h) => [...h, type]);
    if (type === 'learn') setLearnCount((c) => c + 1);
    else setKnowCount((c) => c + 1);
    setIndex((i) => i + 1);
  };

  const handleUndo = () => {
    if (index === 0 || history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    if (last === 'learn') setLearnCount((c) => Math.max(0, c - 1));
    else setKnowCount((c) => Math.max(0, c - 1));
    setIndex((i) => i - 1);
    setFlipped(false);
  };

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setIndex(0);
    setFlipped(false);
    setLearnCount(0);
    setKnowCount(0);
    setHistory([]);
  };

  const handleRestart = () => {
    setIndex(0);
    setFlipped(false);
    setLearnCount(0);
    setKnowCount(0);
    setHistory([]);
  };

  return (
    <div className="relative mx-auto w-full max-w-[390px]">
      {/* Ambient emerald glow */}
      <div className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-[#34E0A1]/10 blur-3xl" />

      {/* App-styled interactive frame */}
      <div className="relative rounded-[2.2rem] border border-[#264A3B] bg-[#0B1914] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        {/* Top bar */}
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-bold text-white">
            {isComplete ? 'Session Complete' : currentCard.subject}
          </span>
          <span className="rounded-full border border-[#264A3B] bg-[#13261F] px-2.5 py-0.5 text-[11px] font-semibold text-[#9EB9AC]">
            Try it live
          </span>
        </div>

        {/* Progress row matching screenshot */}
        <div className="mb-2 flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#34E0A1] text-xs font-extrabold text-[#062015]">
            {index}
          </span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#173026]">
            <motion.div
              className="h-full rounded-full bg-[#34E0A1]"
              initial={false}
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', stiffness: 200, damping: 24 }}
            />
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#264A3B] bg-[#13261F] text-xs font-bold text-[#B9CEC3]">
            {cards.length}
          </span>
        </div>

        {/* Learn vs Know pills */}
        <div className="mb-4 flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-[#F07C74]">
            <span className="h-2 w-2 rounded-full bg-[#F07C74]" />
            Learn {learnCount}
          </span>
          <span className="flex items-center gap-1.5 text-[#34E0A1]">
            {knowCount} Know
            <span className="h-2 w-2 rounded-full bg-[#34E0A1]" />
          </span>
        </div>

        {/* 3D Flip Card */}
        {isComplete ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex h-[290px] flex-col items-center justify-center rounded-[1.6rem] border border-[#34E0A1]/40 bg-[#13261F] p-6 text-center"
          >
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#34E0A1]/15 text-[#34E0A1]">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-white">Deck Complete!</h3>
            <p className="mt-1.5 text-sm text-[#A5BEB2]">
              You knew <span className="font-bold text-[#34E0A1]">{knowCount}</span> of{' '}
              {cards.length} cards. Imagine doing this with your own notes.
            </p>
            <button
              onClick={handleRestart}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#34E0A1] px-5 py-2.5 text-sm font-bold text-[#062015] transition hover:bg-[#4EEBAD]"
            >
              <RotateCcw className="h-4 w-4" />
              Practice Again
            </button>
          </motion.div>
        ) : (
          <div
            onClick={() => setFlipped((f) => !f)}
            className="perspective-1200 h-[290px] cursor-pointer select-none"
            role="button"
            tabIndex={0}
            aria-label="Flip flashcard"
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            <motion.div
              className="preserve-3d relative h-full w-full"
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* FRONT */}
              <div className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-[1.6rem] border border-[#264A3B] bg-gradient-to-b from-[#173026] to-[#12261F] p-5 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#8EB0A0]">
                    Question
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(currentCard.question);
                    }}
                    className="rounded-full p-1.5 text-[#9EC0B0] transition hover:bg-[#1E3E31] hover:text-white"
                    aria-label="Read question aloud"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="px-1 text-center">
                  <p className="text-[20px] font-bold leading-snug text-white">
                    {currentCard.question}
                  </p>
                </div>

                <p className="text-center text-[11px] font-medium text-[#7EA090]">
                  Tap to flip • choose Learn or Know
                </p>
              </div>

              {/* BACK */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-[1.6rem] border border-[#34E0A1]/50 bg-gradient-to-b from-[#14372A] to-[#0F271E] p-5 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#34E0A1]">
                    Answer
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(currentCard.answer);
                    }}
                    className="rounded-full p-1.5 text-[#34E0A1] transition hover:bg-[#1F4A39]"
                    aria-label="Read answer aloud"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="px-1 text-center">
                  <p className="font-mono text-lg font-semibold leading-relaxed text-[#E7FFF5]">
                    {currentCard.answer}
                  </p>
                  <p className="mt-3 rounded-xl border border-[#264A3B] bg-[#0C1D17]/70 px-3 py-2 text-xs text-[#9EC0B0]">
                    {currentCard.hint}
                  </p>
                </div>

                <p className="text-center text-[11px] font-medium text-[#68D9AF]">
                  Tap again to see question
                </p>
              </div>
            </motion.div>
          </div>
        )}

        {/* Learn / Know buttons matching screenshot */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            onClick={() => handleAnswer('learn')}
            disabled={isComplete}
            className="flex items-center justify-center gap-2 rounded-2xl border border-[#73373D] bg-[#3D1D22] py-3 text-sm font-bold text-[#F59C95] transition hover:bg-[#4D242B] active:scale-[0.98] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Learn
          </button>
          <button
            onClick={() => handleAnswer('know')}
            disabled={isComplete}
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#34E0A1] py-3 text-sm font-extrabold text-[#062015] transition hover:bg-[#4DF0B3] active:scale-[0.98] disabled:opacity-40"
          >
            Know
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Bottom utility icons (Undo / Shuffle) */}
        <div className="mt-3 flex items-center justify-between">
          <button
            onClick={handleUndo}
            disabled={index === 0}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#264A3B] bg-[#13261F] text-[#9EB9AC] transition hover:border-[#34E0A1]/50 hover:text-white disabled:opacity-35"
            aria-label="Undo last card"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <span className="text-[11px] font-medium text-[#709182]">
            Tap card to flip • Web Audio enabled
          </span>
          <button
            onClick={handleShuffle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#264A3B] bg-[#13261F] text-[#9EB9AC] transition hover:border-[#34E0A1]/50 hover:text-white"
            aria-label="Shuffle cards"
          >
            <Shuffle className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
