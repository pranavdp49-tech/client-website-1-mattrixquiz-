import { ArrowLeft, Mail, Shield, Trash2, FileText } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

export type LegalRoute = 'privacy' | 'terms' | 'delete-account' | 'support';

interface LegalPageProps {
  route: LegalRoute;
  onBack: () => void;
}

const LEGAL_META = {
  privacy: {
    title: 'Privacy Policy',
    icon: Shield,
    updated: 'December 26, 2026',
  },
  terms: {
    title: 'Terms of Service',
    icon: FileText,
    updated: 'December 26, 2026',
  },
  'delete-account': {
    title: 'Account & Data Deletion',
    icon: Trash2,
    updated: 'December 26, 2026',
  },
  support: {
    title: 'Support & Contact',
    icon: Mail,
    updated: 'December 26, 2026',
  },
};

export function LegalPage({ route, onBack }: LegalPageProps) {
  const meta = LEGAL_META[route];
  const Icon = meta.icon;

  return (
    <div className="mx-auto min-h-[75vh] max-w-3xl px-4 pt-28 pb-20">
      <button
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#264A3B] bg-[#13261F] px-4 py-2 text-xs font-bold text-[#CDE2D8] hover:border-[#34E0A1]/50 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to MatrixQuiz
      </button>

      <div className="rounded-[2rem] border border-[#264A3B] bg-[#11231C] p-7 sm:p-10">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#34E0A1]/15 text-[#34E0A1]">
          <Icon className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-white">{meta.title}</h1>
        <p className="mt-1 text-xs font-medium text-[#7FA091]">
          Last updated: {meta.updated} · {SITE_CONFIG.appName}
        </p>

        <div className="mt-8 space-y-5 text-sm leading-relaxed text-[#C6DCD1]">
          {route === 'privacy' && (
            <>
              <p>
                {SITE_CONFIG.appName} (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) respects your privacy. This policy explains what
                information is processed when you use the {SITE_CONFIG.appName} Android application and website.
              </p>
              <h2 className="text-base font-bold text-white">1. Study Material You Import</h2>
              <p>
                When you use Scan, Image, Docx, or Paste import tools, your content is processed solely to generate your requested flashcards, quizzes, and Smart Notes. Study sets default to Private.
              </p>
              <h2 className="text-base font-bold text-white">2. Account &amp; Waitlist Data</h2>
              <p>
                If you create an account or join our launch waitlist, we collect only the basic details needed (such as your email address and display name) to sync your library or send launch updates.
              </p>
              <h2 className="text-base font-bold text-white">3. Payments &amp; Subscriptions</h2>
              <p>
                Paid subscriptions (MatrixQuiz Pro and Exam Pass) are billed securely through Google Play Billing. We do not store your credit card or UPI details.
              </p>
              <h2 className="text-base font-bold text-white">4. Contact</h2>
              <p>
                For any privacy questions, email us at{' '}
                <a className="font-semibold text-[#34E0A1] underline" href={`mailto:${SITE_CONFIG.contactEmail}`}>
                  {SITE_CONFIG.contactEmail}
                </a>.
              </p>
            </>
          )}

          {route === 'terms' && (
            <>
              <p>
                By using {SITE_CONFIG.appName}, you agree to these Terms of Service. Please review them carefully before using AI-generated study tools.
              </p>
              <h2 className="text-base font-bold text-white">1. Educational Use</h2>
              <p>
                AI-generated flashcards, quizzes, and Smart Notes are provided to assist learning. Always verify critical formulas, dates, and definitions against your official course material.
              </p>
              <h2 className="text-base font-bold text-white">2. Subscriptions &amp; Refunds</h2>
              <p>
                Pro plans renew automatically via Google Play unless canceled before the end of the billing period. Refunds follow Google Play Store policies.
              </p>
              <h2 className="text-base font-bold text-white">3. Acceptable Use</h2>
              <p>
                You retain ownership of the notes you upload. Please do not upload unlawful content or attempt to abuse automated generation limits.
              </p>
            </>
          )}

          {route === 'delete-account' && (
            <>
              <p>
                In compliance with Google Play Store data safety requirements, you may request permanent deletion of your {SITE_CONFIG.appName} account and associated study sets at any time.
              </p>
              <h2 className="text-base font-bold text-white">How to delete your account</h2>
              <ol className="list-decimal space-y-2 pl-5">
                <li>Open {SITE_CONFIG.appName} and navigate to Settings → Account → Delete Account.</li>
                <li>
                  Or email{' '}
                  <a className="font-semibold text-[#34E0A1] underline" href={`mailto:${SITE_CONFIG.contactEmail}?subject=Delete%20My%20MatrixQuiz%20Account`}>
                    {SITE_CONFIG.contactEmail}
                  </a>{' '}
                  from your registered email address with the subject <strong>&ldquo;Delete My MatrixQuiz Account&rdquo;</strong>.
                </li>
              </ol>
              <p>
                All personal data and cloud-synced decks are permanently erased within 7 business days.
              </p>
            </>
          )}

          {route === 'support' && (
            <>
              <p>
                Have feedback, found a bug, or want to suggest a feature before launch? We&apos;d love to hear from you.
              </p>
              <div className="rounded-2xl border border-[#264A3B] bg-[#0B1914] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#34E0A1]">Direct Support Email</p>
                <a
                  href={`mailto:${SITE_CONFIG.contactEmail}`}
                  className="mt-1 block text-lg font-bold text-white hover:text-[#34E0A1]"
                >
                  {SITE_CONFIG.contactEmail}
                </a>
                <p className="mt-2 text-xs text-[#8AA799]">
                  Typical reply time: within 24 hours.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
