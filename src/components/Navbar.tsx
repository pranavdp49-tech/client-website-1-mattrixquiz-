import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Menu, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

interface NavbarProps {
  onOpenWaitlist: (source?: string) => void;
  onNavigateHome: () => void;
  activeRoute: string;
}

export function Navbar({ onOpenWaitlist, onNavigateHome, activeRoute }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { label: 'Import', href: '#import' },
    { label: 'Features', href: '#features' },
    { label: 'Try Quiz', href: '#practice' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'FAQ', href: '#faq' },
  ];

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    if (activeRoute !== 'home') {
      onNavigateHome();
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-4">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full border px-4 py-2.5 transition-all duration-300 ${
          scrolled
            ? 'border-[#264A3B] bg-[#0B1914]/90 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl'
            : 'border-[#264A3B]/60 bg-[#0C1A15]/70 backdrop-blur-md'
        }`}
      >
        {/* Brand */}
        <button
          onClick={() => {
            onNavigateHome();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <img
            src="/fox-avatar.png"
            alt="MatrixQuiz fox mascot"
            className="h-8 w-8 rounded-full ring-2 ring-[#34E0A1]/40 transition-transform duration-300 group-hover:scale-110 group-hover:ring-[#34E0A1]"
          />
          <span className="text-lg font-extrabold tracking-tight text-white">
            Matrix<span className="text-[#34E0A1]">Quiz</span>
          </span>
        </button>

        {/* Center pill links with spring sliding hover indicator */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-[#1E3A2E] bg-[#0F211B]/80 p-1 md:flex"
          onMouseLeave={() => setHoveredHref(null)}
        >
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => handleLinkClick(link.href)}
              onMouseEnter={() => setHoveredHref(link.href)}
              className="relative rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#B9CEC3] transition-colors hover:text-white"
            >
              {hoveredHref === link.href && (
                <motion.span
                  layoutId="nav-hover-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-[#2F5B48] bg-[#19352A]"
                />
              )}
              <span className="relative z-10">{link.label}</span>
            </button>
          ))}
        </nav>

        {/* Right CTA */}
        <div className="hidden items-center gap-2 md:flex">
          <div className="flex items-center gap-1.5 rounded-full border border-[#E5B94C]/35 bg-[#2A220F]/70 px-3 py-1.5 text-[11px] font-bold text-[#F0C65B]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>0/3 Daily Free</span>
          </div>
          {SITE_CONFIG.isLive ? (
            <a
              href={SITE_CONFIG.playStoreUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-primary-lux group inline-flex items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-extrabold"
            >
              <span>Get on Play Store</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </a>
          ) : (
            <button
              onClick={() => onOpenWaitlist('navbar')}
              className="btn-primary-lux group inline-flex items-center gap-1.5 rounded-full px-4.5 py-2 text-xs font-extrabold"
            >
              <span>Notify Me</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="btn-glass-lux inline-flex h-9 w-9 items-center justify-center rounded-full md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-[#264A3B] bg-[#0B1914]/95 p-4 shadow-2xl backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => handleLinkClick(link.href)}
                className="rounded-2xl px-4 py-3 text-left text-sm font-semibold text-[#D6E6DE] hover:bg-[#13261F]"
              >
                {link.label}
              </button>
            ))}
          </div>
          <div className="mt-3 border-t border-[#1E3A2E] pt-3">
            {SITE_CONFIG.isLive ? (
              <a
                href={SITE_CONFIG.playStoreUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#34E0A1] px-4 py-3 text-sm font-bold text-[#062015]"
              >
                Get it on Google Play
                <ArrowRight className="h-4 w-4" />
              </a>
            ) : (
              <button
                onClick={() => {
                  setMobileOpen(false);
                  onOpenWaitlist('mobile_menu');
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#34E0A1] px-4 py-3 text-sm font-bold text-[#062015]"
              >
                Join Launch Waitlist
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
