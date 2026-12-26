import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Bell, ArrowRight } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

interface WaitlistModalProps {
  open: boolean;
  onClose: () => void;
  source?: string;
}

export function WaitlistModal({ open, onClose, source }: WaitlistModalProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem('matrixquiz_waitlist') || '[]');
      existing.push({ email: email.trim(), source, at: new Date().toISOString() });
      localStorage.setItem('matrixquiz_waitlist', JSON.stringify(existing));
    } catch {
      // Ignore storage errors in restricted contexts
    }
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setEmail('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-[2rem] border border-[#264A3B] bg-[#0D1E18] p-7 shadow-[0_30px_90px_rgba(0,0,0,0.75)]"
          >
            <button
              onClick={resetAndClose}
              className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#264A3B] bg-[#13261F] text-[#A8C2B5] hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="py-4 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#34E0A1]/15 text-[#34E0A1]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-extrabold text-white">You&apos;re on the list!</h3>
                <p className="mt-2 text-sm text-[#9EB9AC]">
                  We&apos;ll email <span className="font-semibold text-white">{email}</span> as soon
                  as <span className="text-[#34E0A1]">{SITE_CONFIG.appName}</span> launches on
                  Google Play with early-bird pricing.
                </p>
                <button
                  onClick={resetAndClose}
                  className="mt-6 w-full rounded-2xl bg-[#34E0A1] py-3 text-sm font-extrabold text-[#062015] hover:bg-[#4FF0B5]"
                >
                  Back to MatrixQuiz
                </button>
              </div>
            ) : (
              <>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#34E0A1]/35 bg-[#153528] text-[#34E0A1]">
                  <Bell className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-extrabold text-white">
                  Get notified on launch day
                </h3>
                <p className="mt-1.5 text-sm text-[#9EB9AC]">
                  MatrixQuiz lands on the Google Play Store in 3 days. Leave your email for the
                  direct download link &amp; Founding Member Pro perk.
                </p>
                <form onSubmit={handleSubmit} className="mt-5 space-y-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-[#264A3B] bg-[#091410] px-4 py-3.5 text-sm text-white placeholder-[#5F7E70] outline-none transition focus:border-[#34E0A1]"
                  />
                  <button
                    type="submit"
                    className="btn-primary-lux btn-primary-glow group flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold"
                  >
                    <span>Notify Me at Launch</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </form>
                <p className="mt-3 text-center text-[11px] text-[#709182]">
                  No spam. One launch email + early-bird pricing note.
                </p>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
