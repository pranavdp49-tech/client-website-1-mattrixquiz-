export type BillingCycle = 'monthly' | 'yearly';

export interface PricingTier {
  id: 'free' | 'pro' | 'exam';
  name: string;
  tagline: string;
  badge?: string;
  highlighted?: boolean;
  /**
   * Leave as null until you decide your final launch price.
   * Example once ready: monthly: "₹149", yearly: "₹99"
   */
  price: {
    monthly: string | null;
    yearly: string | null;
  };
  priceNote: {
    monthly: string;
    yearly: string;
  };
  ctaLabel: string;
  features: string[];
}

export const SITE_CONFIG = {
  appName: 'MatrixQuiz',
  creatorName: 'Mevronix',
  tagline: 'Turn your notes into a complete AI study kit',
  /**
   * Flip `isLive` to `true` once MatrixQuiz is published on Google Play.
   * This swaps the countdown/waitlist CTA to the live Play Store download button.
   */
  isLive: false,
  launchDateIso: '2026-12-29T12:00:00+05:30',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.matrixquiz.app',
  contactEmail: 'support@matrixquiz.app',
  currencySymbol: '₹',

  /**
   * Update the `price` fields below when you're ready to announce pricing.
   * Any `null` price renders as a clean "Price TBA" placeholder with an early-bird badge.
   */
  pricing: {
    yearlySavingsLabel: 'Save 40%',
    announcementBanner: 'Final launch prices will be revealed before Play Store launch — join early for founder perks.',
    tiers: [
      {
        id: 'free',
        name: 'Starter',
        tagline: 'Everything you need to build daily study momentum.',
        price: {
          monthly: '₹0',
          yearly: '₹0',
        },
        priceNote: {
          monthly: 'Free forever',
          yearly: 'Free forever',
        },
        ctaLabel: 'Start Free',
        features: [
          '3 AI study kits per day (Scan, Image, Docx, Paste)',
          'Unlimited manual flashcard sets',
          'Tap-to-flip & swipe Flashcards mode',
          'Library folders & drag-to-reorder sets',
          'Basic Quick Practice & progress rings',
        ],
      },
      {
        id: 'pro',
        name: 'MatrixQuiz Pro',
        tagline: 'Unlimited AI study kits and smart retention tools.',
        badge: 'Most Popular',
        highlighted: true,
        price: {
          monthly: null, // <-- Tell us your monthly price to fill in
          yearly: null,  // <-- Tell us your yearly (per-month equivalent) price to fill in
        },
        priceNote: {
          monthly: 'Launch price TBA · billed monthly',
          yearly: 'Launch price TBA · billed yearly',
        },
        ctaLabel: 'Join Pro Waitlist',
        features: [
          'Unlimited AI study kits (Scan, Image, Docx, Paste)',
          'Full Smart Notes editor with voice dictation',
          'Adaptive Learn mode with "Not sure?" insights',
          'Smart Focus Areas & spaced-repetition reminders',
          'Text-to-speech audio playback across all decks',
          'Ad-free study sanctuary & offline deck access',
        ],
      },
      {
        id: 'exam',
        name: 'Exam Pass',
        tagline: 'Focused one-time access built for crunch season & finals.',
        badge: 'Best for Exams',
        price: {
          monthly: null, // <-- Tell us your Exam Pass price to fill in
          yearly: null,
        },
        priceNote: {
          monthly: 'One-time price TBA · seasonal pass',
          yearly: 'One-time price TBA · full-year access',
        },
        ctaLabel: 'Reserve Early Access',
        features: [
          'Everything in MatrixQuiz Pro included',
          'Priority AI generation speed for large PDFs & Docx',
          'Export Smart Notes & printable quiz sheets',
          'Shareable study sets for classmates & groups',
          'Founding Member badge inside MatrixQuiz',
        ],
      },
    ] as PricingTier[],
    comparisonRows: [
      { label: 'AI Study Kit Imports (Scan, Image, Docx, Paste)', free: '3 / day', pro: 'Unlimited', exam: 'Unlimited + Priority' },
      { label: 'Manual Flashcard Sets & Folders', free: 'Unlimited', pro: 'Unlimited', exam: 'Unlimited' },
      { label: 'Smart Notes Editor & Voice Dictation', free: 'Basic View', pro: 'Full + Voice', exam: 'Full + Export' },
      { label: 'Focus Areas & Adaptive Review', free: 'Daily Preview', pro: 'Full Engine', exam: 'Full Engine' },
      { label: 'Audio Readout (TTS)', free: 'Standard', pro: 'Unlimited', exam: 'Unlimited' },
      { label: 'Offline Access & Ad-Free Experience', free: '—', pro: 'Included', exam: 'Included' },
    ],
  },
};
