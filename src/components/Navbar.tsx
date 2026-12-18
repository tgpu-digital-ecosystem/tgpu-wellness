import React, { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { Translations } from '../data/i18n';
import { ViewSurface } from '../types';

interface NavbarProps {
  t: Translations;
  viewSurface: ViewSurface;
  onToggleSurface: (surface: ViewSurface) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ t, viewSurface, onToggleSurface }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '#pillars', label: t.nav.pillars },
    { href: '#modes', label: t.nav.modes },
    { href: '#pricing', label: t.nav.pricing },
    { href: '#library', label: t.nav.library },
    { href: '#faq', label: t.nav.faq },
  ];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (viewSurface !== 'website') {
      onToggleSurface('website');
      setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-black/8 bg-[#FAFAF6]/92 backdrop-blur-md dark:border-white/10 dark:bg-[#0B140F]/92">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-5">
        {/* Zone 1: Brand wordmark (single clean line) */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onToggleSurface('website');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex min-w-0 items-center gap-2 whitespace-nowrap text-base font-bold tracking-tight text-[#103B2C] dark:text-[#F2F6F3]"
        >
          <img
            src="/assets/TGPU%20Wellness%20Green%20Gold%20Logo.png"
            alt="TGPU Wellness"
            className="h-8 w-auto max-w-20 shrink-0 object-contain"
            referrerPolicy="no-referrer"
          />
          <span className="truncate">{t.brandName}</span>
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden items-center gap-3 lg:flex xl:gap-6" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => handleNavClick(link.href)}
              className="shrink-0 whitespace-nowrap text-sm font-medium text-[#47554D] transition-colors hover:text-[#103B2C] hover:underline hover:underline-offset-4 dark:text-[#B6C5BC] dark:hover:text-[#D9F56C]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleSurface(viewSurface === 'website' ? 'app' : 'website')}
            className="hidden min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#103B2C] px-4 py-2 text-xs font-semibold text-white transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#0D3024] dark:bg-[#D9F56C] dark:text-[#101410] dark:hover:bg-[#E4FA89] sm:inline-flex"
          >
            <span>{viewSurface === 'website' ? t.nav.openApp : t.nav.overview}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-black/10 text-[#103B2C] dark:border-white/15 dark:text-[#F2F6F3] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-t border-black/8 bg-[#FAFAF6] px-4 py-4 dark:border-white/10 dark:bg-[#101B14] lg:hidden">
          <nav className="flex min-w-0 flex-col gap-1 [overflow-wrap:anywhere]" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => handleNavClick(link.href)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-[#101410] hover:bg-black/5 dark:text-[#F2F6F3] dark:hover:bg-white/5"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onToggleSurface(viewSurface === 'website' ? 'app' : 'website');
              }}
              className="mt-2 flex min-h-[46px] w-full min-w-0 items-center justify-center gap-2 rounded-xl bg-[#103B2C] px-4 py-2 text-sm font-semibold text-white dark:bg-[#D9F56C] dark:text-[#101410]"
            >
              <span className="min-w-0">{viewSurface === 'website' ? t.nav.openApp : t.nav.overview}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
