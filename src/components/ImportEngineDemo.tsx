import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScanLine, Image as ImageIcon, FileText, ClipboardPaste, ArrowRight, Sparkles, BookOpen, Layers, CheckSquare } from 'lucide-react';
import { IMPORT_MODES } from '../data/demoData';

const MODE_ICONS = {
  scan: ScanLine,
  image: ImageIcon,
  docx: FileText,
  paste: ClipboardPaste,
};

export function ImportEngineDemo() {
  const [activeId, setActiveId] = useState<'scan' | 'image' | 'docx' | 'paste'>('scan');
  const mode = IMPORT_MODES.find((m) => m.id === activeId)!;

  return (
    <section id="import" className="relative px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#34E0A1]/30 bg-[#13261F] px-3.5 py-1 text-xs font-bold text-[#34E0A1]">
            <Sparkles className="h-3.5 w-3.5" />
            4-Way AI Study Engine
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            From messy notes to a complete{' '}
            <span className="text-[#34E0A1]">AI study kit</span>
          </h2>
          <p className="mt-3 text-base text-[#9EB9AC]">
            Import material the way you actually study. Click any input method below to see how
            MatrixQuiz builds flashcards, quizzes, and Smart Notes in seconds.
          </p>
        </div>

        {/* 4 Import Mode Pills (echoing Home screen card) */}
        <div className="mx-auto mt-10 grid max-w-2xl grid-cols-2 gap-3 rounded-3xl border border-[#264A3B] bg-[#10221B] p-3 sm:grid-cols-4">
          {IMPORT_MODES.map((item) => {
            const Icon = MODE_ICONS[item.id];
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                onClick={() => setActiveId(item.id)}
                className={`relative flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-sm font-bold transition-all ${
                  isActive
                    ? 'border-[#34E0A1]/70 bg-[#17362A] text-[#34E0A1] shadow-[0_0_24px_rgba(52,224,161,0.16)]'
                    : 'border-[#1E3A2E] bg-[#13261F]/70 text-[#A8C2B5] hover:border-[#2C5544] hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Transformation Preview */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="mt-8 grid items-stretch gap-5 lg:grid-cols-[1fr_auto_1.35fr]"
          >
            {/* Left: Input Card */}
            <div className="flex flex-col justify-between rounded-3xl border border-[#264A3B] bg-[#13261F] p-6">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#0C1A15] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#E5B94C]">
                  Input · {mode.label}
                </div>
                <h3 className="text-xl font-bold text-white">{mode.inputTitle}</h3>
                <p className="mt-1.5 text-sm text-[#9EB9AC]">{mode.inputSubtitle}</p>
                <div className="mt-5 rounded-2xl border border-dashed border-[#2F5947] bg-[#0B1813] p-4 font-mono text-xs leading-relaxed text-[#CDE2D8]">
                  {mode.rawSnippet}
                </div>
              </div>
              <p className="mt-4 text-xs text-[#7FA091]">
                Plus <span className="font-semibold text-white">+ Create manually</span> when you
                want full term-by-term control.
              </p>
            </div>

            {/* Middle Arrow */}
            <div className="flex items-center justify-center">
              <div className="flex h-11 w-11 rotate-90 items-center justify-center rounded-full border border-[#34E0A1]/40 bg-[#143327] text-[#34E0A1] shadow-[0_0_24px_rgba(52,224,161,0.2)] lg:rotate-0">
                <ArrowRight className="h-5 w-5" />
              </div>
            </div>

            {/* Right: Output Study Kit */}
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Flashcard Output */}
              <div className="rounded-3xl border border-[#264A3B] bg-[#13261F] p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#34E0A1]">
                  <Layers className="h-4 w-4" />
                  Flashcard
                </div>
                <p className="text-sm font-bold text-white">{mode.flashcard.front}</p>
                <div className="mt-3 rounded-xl border border-[#34E0A1]/25 bg-[#0D1E18] p-3 text-xs font-medium text-[#BFF5DF]">
                  {mode.flashcard.back}
                </div>
              </div>

              {/* Quiz Output */}
              <div className="rounded-3xl border border-[#264A3B] bg-[#13261F] p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5B94C]">
                  <CheckSquare className="h-4 w-4" />
                  Learn Quiz
                </div>
                <p className="text-sm font-bold text-white">{mode.quiz.q}</p>
                <div className="mt-3 space-y-1.5">
                  {mode.quiz.options.map((opt) => (
                    <div
                      key={opt}
                      className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${
                        opt === mode.quiz.a
                          ? 'border-[#34E0A1]/60 bg-[#34E0A1]/15 text-[#D8FFF0]'
                          : 'border-[#1E3A2E] bg-[#0D1D17] text-[#8DAA9C]'
                      }`}
                    >
                      {opt}
                    </div>
                  ))}
                </div>
              </div>

              {/* Smart Notes Output */}
              <div className="rounded-3xl border border-[#264A3B] bg-[#13261F] p-5 sm:col-span-2">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#34E0A1]">
                    <BookOpen className="h-4 w-4" />
                    Smart Notes
                  </div>
                  <span className="rounded-full border border-[#264A3B] bg-[#0D1E18] px-2.5 py-0.5 text-[10px] font-semibold text-[#9EB9AC]">
                    Auto-structured
                  </span>
                </div>
                <ul className="space-y-2">
                  {mode.smartNotes.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-sm text-[#D6E8DF]">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#34E0A1]" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
