import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PageView } from '../types/portfolio';

const NAV_TABS: { id: PageView; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'academic', label: 'Academic Projects' },
  { id: 'internship', label: 'Internship Projects' },
];

export const Navbar: React.FC = () => {
  const { activePage, setActivePage } = usePortfolio();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageView) => {
    setActivePage(page);
    setMobileOpen(false);
  };

  return (
    <header className="fixed top-2 sm:top-2.5 inset-x-0 z-40 px-3 sm:px-5 lg:px-5 pointer-events-none">
      <div className="w-full pointer-events-auto">
        <nav
          aria-label="Primary navigation"
          className="clay-surface theme-transition rounded-full px-4 sm:px-6 py-1.5 sm:py-2 flex items-center justify-between gap-4 sm:gap-6"
        >
          {/* Top-Left: YASHRAJ VERMA in Anton + ARCHITECTURAL PORTFOLIO */}
          <button
            type="button"
            onClick={() => handleNav('internship')}
            className="text-left flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 rounded-xl px-1.5 py-0.5 shrink-0"
          >
            <span
              className="font-display text-base sm:text-lg tracking-[0.06em] uppercase whitespace-nowrap leading-none"
              style={{ color: 'var(--text-primary)' }}
            >
              YASHRAJ VERMA
            </span>
            <span
              className="text-[9px] sm:text-[9.5px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap mt-0.5"
              style={{ color: 'var(--text-muted)' }}
            >
              ARCHITECTURAL PORTFOLIO
            </span>
          </button>

          {/* Top-Right: Warm Peach Active Capsule Nav + Sage Mint Contact Pill */}
          <div className="hidden md:flex items-center gap-2.5">
            <div className="clay-pill theme-transition rounded-full p-1 flex items-center gap-1">
              {NAV_TABS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className="relative px-3.5 lg:px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 rounded-full cursor-pointer transition-colors duration-200 focus-visible:outline-none"
                    style={{
                      color: isActive ? '#1E1A17' : 'var(--text-muted)',
                    }}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeNavPill"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full"
                        style={{
                          background: 'linear-gradient(180deg, #FBE7CE 0%, #F4D2A9 100%)',
                          border: '1px solid #D4A46D',
                          boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.8)',
                        }}
                      />
                    )}
                    <span className="relative z-10">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleNav('contact')}
              className="theme-transition px-4.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
              style={{
                background:
                  activePage === 'contact'
                    ? 'linear-gradient(180deg, #D9ECCF 0%, #BFE0B0 100%)'
                    : 'linear-gradient(180deg, #F2F7ED 0%, #E3EFDC 100%)',
                border:
                  activePage === 'contact' ? '1.5px solid #5F7E55' : '1.5px solid #8DA684',
                color: '#1E1A17',
                boxShadow: '0 4px 10px -6px rgba(55, 76, 46, 0.28)',
              }}
            >
              Contact
            </button>
          </div>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden w-10 h-10 rounded-full clay-pill flex items-center justify-center"
            style={{ color: 'var(--text-primary)' }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {mobileOpen && (
          <div className="md:hidden mt-2 clay-surface rounded-3xl p-3 flex flex-col gap-1.5">
            {[...NAV_TABS, { id: 'contact' as PageView, label: 'Contact' }].map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className="w-full text-left px-4 py-3 rounded-2xl text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: isActive ? '#F5D6B0' : 'transparent',
                    color: '#1E1A17',
                    border: isActive ? '1px solid #D4A46D' : '1px solid transparent',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
