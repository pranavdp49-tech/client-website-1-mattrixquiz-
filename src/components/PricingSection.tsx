import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Crown, Sparkles, ShieldCheck, Smartphone, X, Zap, Infinity as InfinityIcon } from 'lucide-react';
import { SITE_CONFIG, type BillingCycle } from '../config/siteConfig';

interface PricingSectionProps {
  onOpenWaitlist: (source?: string) => void;
}

export function PricingSection({ onOpenWaitlist }: PricingSectionProps) {
  const [cycle, setCycle] = useState<BillingCycle>('yearly');
  const [showPaywallPreview, setShowPaywallPreview] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');

  return (
    <section id="pricing" className="relative px-4 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E5B94C]/35 bg-[#261F0E]/80 px-3.5 py-1 text-xs font-bold text-[#F0C65B]">
            <Crown className="h-3.5 w-3.5" />
            Simple Plans &amp; Paywall
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Start free. Upgrade when you&apos;re ready to{' '}
            <span className="text-[#34E0A1]">go unlimited.</span>
          </h2>
          <p className="mt-3 text-base text-[#9EB9AC]">
            {SITE_CONFIG.pricing.announcementBanner}
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-7 inline-flex items-center gap-1 rounded-full border border-[#264A3B] bg-[#0F211B]/90 p-1 shadow-[0_10px_28px_rgba(0,0,0,0.4)]">
            <button
              onClick={() => setCycle('monthly')}
              className={`relative rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                cycle === 'monthly' ? 'text-[#051c13]' : 'text-[#9EB9AC] hover:text-white'
              }`}
            >
              {cycle === 'monthly' && (
                <motion.span
                  layoutId="billing-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#42f0b0] to-[#26c990] shadow-[0_4px_18px_rgba(52,224,161,0.4)]"
                />
              )}
              <span className="relative z-10">Monthly</span>
            </button>
            <button
              onClick={() => setCycle('yearly')}
              className={`relative inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition-colors ${
                cycle === 'yearly' ? 'text-[#051c13]' : 'text-[#9EB9AC] hover:text-white'
              }`}
            >
              {cycle === 'yearly' && (
                <motion.span
                  layoutId="billing-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#42f0b0] to-[#26c990] shadow-[0_4px_18px_rgba(52,224,161,0.4)]"
                />
              )}
              <span className="relative z-10">Yearly</span>
              <span
                className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                  cycle === 'yearly'
                    ? 'bg-[#051c13]/15 text-[#051c13]'
                    : 'bg-[#E5B94C]/20 text-[#F0C65B]'
                }`}
              >
                {SITE_CONFIG.pricing.yearlySavingsLabel}
              </span>
            </button>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {SITE_CONFIG.pricing.tiers.map((tier) => {
            const rawPrice = tier.price[cycle];
            const isTba = rawPrice === null;
            return (
              <div
                key={tier.id}
                className={`relative flex flex-col justify-between rounded-[2rem] border p-6 transition-all sm:p-7 ${
                  tier.highlighted
                    ? 'border-[#34E0A1]/70 bg-gradient-to-b from-[#163428] via-[#12261F] to-[#0E1E18] shadow-[0_20px_60px_rgba(52,224,161,0.12)]'
                    : 'border-[#264A3B] bg-[#13261F]/90 hover:border-[#356350]'
                }`}
              >
                {tier.badge && (
                  <span
                    className={`absolute -top-3.5 left-6 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold ${
                      tier.highlighted
                        ? 'bg-[#34E0A1] text-[#062015]'
                        : 'border border-[#E5B94C]/40 bg-[#2A220F] text-[#F0C65B]'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {tier.badge}
                  </span>
                )}

                <div>
                  <h3 className="text-xl font-extrabold text-white">{tier.name}</h3>
                  <p className="mt-1.5 text-sm text-[#9EB9AC]">{tier.tagline}</p>

                  {/* Price slot — clean TBA badge until user provides final prices */}
                  <div className="mt-6 flex items-end gap-2 border-b border-[#213F33] pb-6">
                    {isTba ? (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-4xl font-extrabold tracking-tight text-white">
                          {SITE_CONFIG.currencySymbol}—
                        </span>
                        <span className="rounded-full border border-[#E5B94C]/40 bg-[#2A220F] px-2.5 py-1 text-[11px] font-bold text-[#F5D275]">
                          Price TBA
                        </span>
                      </div>
                    ) : (
                      <>
                        <span className="font-mono text-4xl font-extrabold tracking-tight text-white">
                          {rawPrice}
                        </span>
                        <span className="pb-1 text-xs font-semibold text-[#8EACA0]">/ forever</span>
                      </>
                    )}
                  </div>
                  <p className="mt-2 text-xs font-medium text-[#7FA091]">
                    {tier.priceNote[cycle]}
                  </p>

                  {/* Features */}
                  <ul className="mt-6 space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm text-[#DCEAE3]">
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            tier.highlighted
                              ? 'bg-[#34E0A1]/20 text-[#34E0A1]'
                              : 'bg-[#1D3B2F] text-[#7FE8C0]'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <div className="mt-8">
                  <button
                    onClick={() =>
                      onOpenWaitlist(`pricing_${tier.id}_${cycle}`)
                    }
                    className={`w-full rounded-2xl py-3.5 text-sm font-extrabold ${
                      tier.highlighted
                        ? 'btn-primary-lux btn-primary-glow'
                        : 'btn-glass-lux'
                    }`}
                  >
                    {tier.ctaLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trigger for interactive in-app paywall preview */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => setShowPaywallPreview(true)}
            className="btn-gold-lux group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold"
          >
            <Smartphone className="h-4 w-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
            <span>Preview In-App Pro Paywall</span>
          </button>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#8AA799]">
            <ShieldCheck className="h-4 w-4 text-[#34E0A1]" />
            Cancel anytime via Google Play Subscriptions
          </span>
        </div>

        {/* Compact Comparison Table */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-[#264A3B] bg-[#0F211B]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#1E3A2E] bg-[#13261F] text-xs uppercase tracking-wider text-[#9EB9AC]">
                  <th className="px-6 py-4 font-bold">Feature</th>
                  <th className="px-4 py-4 font-bold">Starter</th>
                  <th className="px-4 py-4 font-bold text-[#34E0A1]">MatrixQuiz Pro</th>
                  <th className="px-4 py-4 font-bold text-[#F0C65B]">Exam Pass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A3329]">
                {SITE_CONFIG.pricing.comparisonRows.map((row) => (
                  <tr key={row.label} className="hover:bg-[#13261F]/60">
                    <td className="px-6 py-3.5 font-medium text-[#E4F1EA]">{row.label}</td>
                    <td className="px-4 py-3.5 text-[#98B4A6]">{row.free}</td>
                    <td className="px-4 py-3.5 font-semibold text-[#34E0A1]">{row.pro}</td>
                    <td className="px-4 py-3.5 font-semibold text-[#F0C65B]">{row.exam}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Interactive In-App Mobile Paywall Preview Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {showPaywallPreview && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
                onClick={() => setShowPaywallPreview(false)}
              >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[380px] overflow-hidden rounded-[2.2rem] border border-[#2D5847] bg-[#0B1914] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.8)]"
            >
              {/* Subtle top emerald glow */}
              <div className="pointer-events-none absolute -top-20 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-[#34E0A1]/20 blur-3xl" />

              <button
                onClick={() => setShowPaywallPreview(false)}
                className="absolute top-4 right-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#264A3B] bg-[#13261F] text-[#A8C2B5] hover:text-white"
                aria-label="Close paywall preview"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5B94C]/40 bg-[#261F0E] shadow-lg">
                  <Crown className="h-7 w-7 text-[#F0C65B]" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#34E0A1]">
                  In-App Paywall Preview
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-white">
                  Unlock Matrix<span className="text-[#34E0A1]">Quiz</span> Pro
                </h3>
                <p className="mt-1.5 text-xs text-[#9EB9AC]">
                  You&apos;ve reached the 0/3 daily free AI kit limit. Go unlimited and ace every exam.
                </p>
              </div>

              {/* Perks */}
              <div className="mt-5 space-y-2.5 rounded-2xl border border-[#1E3A2E] bg-[#11231C] p-4">
                {[
                  { icon: InfinityIcon, text: 'Unlimited Scan, Image, Docx & Paste kits' },
                  { icon: Zap, text: 'Full Smart Notes editor + voice dictation' },
                  { icon: Sparkles, text: 'Adaptive Focus Areas & offline study' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 text-xs font-semibold text-[#E2EFE8]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#34E0A1]/15 text-[#34E0A1]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span>{text}</span>
                  </div>
                ))}
              </div>

              {/* Selectable Plan Pills */}
              <div className="mt-4 space-y-2.5">
                <button
                  onClick={() => setSelectedPlan('yearly')}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                    selectedPlan === 'yearly'
                      ? 'border-[#34E0A1] bg-[#153629]'
                      : 'border-[#244638] bg-[#10211B]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-white">Yearly Plan</span>
                      <span className="rounded-full bg-[#E5B94C] px-2 py-0.5 text-[10px] font-extrabold text-[#1E1605]">
                        BEST VALUE
                      </span>
                    </div>
                    <span className="text-[11px] text-[#8DAA9C]">Price TBA · billed annually</span>
                  </div>
                  <span className="font-mono text-lg font-extrabold text-white">
                    {SITE_CONFIG.pricing.tiers[1].price.yearly ?? `${SITE_CONFIG.currencySymbol}—`}
                  </span>
                </button>

                <button
                  onClick={() => setSelectedPlan('monthly')}
                  className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                    selectedPlan === 'monthly'
                      ? 'border-[#34E0A1] bg-[#153629]'
                      : 'border-[#244638] bg-[#10211B]'
                  }`}
                >
                  <div>
                    <span className="text-sm font-bold text-white">Monthly Plan</span>
                    <p className="text-[11px] text-[#8DAA9C]">Price TBA · cancel anytime</p>
                  </div>
                  <span className="font-mono text-lg font-extrabold text-white">
                    {SITE_CONFIG.pricing.tiers[1].price.monthly ?? `${SITE_CONFIG.currencySymbol}—`}
                  </span>
                </button>
              </div>

              <button
                onClick={() => {
                  setShowPaywallPreview(false);
                  onOpenWaitlist(`paywall_modal_${selectedPlan}`);
                }}
                className="btn-primary-lux btn-primary-glow mt-5 w-full rounded-2xl py-3.5 text-sm font-extrabold"
              >
                Notify Me When Launch Price Drops
              </button>
              <p className="mt-2.5 text-center text-[10px] text-[#709182]">
                Interactive preview only · final price updates live from siteConfig.ts
              </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
