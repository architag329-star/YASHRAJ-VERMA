import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, Layers, Mouse, Ruler, Sparkles } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { GalleryCardVisual } from './GalleryCardVisual';

const SECTION_TABS = [
  { label: 'Brief', cardIndex: 0 },
  { label: 'Approach', cardIndex: 1 },
  { label: 'Features', cardIndex: 2 },
  { label: 'Materials', cardIndex: 3 },
  { label: 'Drawings (5)', cardIndex: 4 },
];

export const ProjectInfoPanel: React.FC = () => {
  const {
    displayedProject,
    visibleWheelProjects,
    selectedProjectId,
    setSelectedProjectId,
    isAutoRotating,
    setIsAutoRotating,
    nextProject,
    prevProject,
  } = usePortfolio();

  const viewportRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const targetOffsetRef = useRef(0);
  const currentOffsetRef = useRef(0);
  const maxOffsetRef = useRef(0);
  const activeTabRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number; offset: number } | null>(null);

  const [activeTabIdx, setActiveTabIdx] = useState(0);

  const recomputeBounds = useCallback(() => {
    const viewport = viewportRef.current;
    const strip = stripRef.current;
    if (!viewport || !strip) return;
    const isDesktop = window.innerWidth >= 1024;
    // Keep the final drawing card clearly visible inside the unobstructed left frame beside the 3D disc
    const visibleWindow = isDesktop
      ? Math.min(viewport.clientWidth, window.innerWidth * 0.56)
      : viewport.clientWidth;
    const maxOffset = Math.max(0, strip.scrollWidth - visibleWindow);
    maxOffsetRef.current = maxOffset;
    if (targetOffsetRef.current > maxOffset) {
      targetOffsetRef.current = maxOffset;
    }
  }, []);

  // Reset horizontal rail smoothly to Brief card whenever active project switches
  useEffect(() => {
    targetOffsetRef.current = 0;
    currentOffsetRef.current = 0;
    activeTabRef.current = 0;
    setActiveTabIdx(0);
    if (stripRef.current) {
      stripRef.current.style.transform = 'translate3d(0px, 0, 0)';
    }
    const raf = requestAnimationFrame(() => recomputeBounds());
    return () => cancelAnimationFrame(raf);
  }, [displayedProject.id, recomputeBounds]);

  // Recompute bounds on window resize / responsive breakpoint changes
  useEffect(() => {
    recomputeBounds();
    window.addEventListener('resize', recomputeBounds);
    return () => window.removeEventListener('resize', recomputeBounds);
  }, [recomputeBounds]);

  // 60fps smooth horizontal glide animation driven by mouse wheel or tab jump (no manual scrollbar)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const diff = targetOffsetRef.current - currentOffsetRef.current;
      if (Math.abs(diff) > 0.35) {
        currentOffsetRef.current += diff * (1 - Math.exp(-12 * dt));
      } else {
        currentOffsetRef.current = targetOffsetRef.current;
      }

      const strip = stripRef.current;
      if (strip) {
        strip.style.transform = `translate3d(${-currentOffsetRef.current.toFixed(1)}px, 0, 0)`;

        const children = strip.children;
        const probeX = currentOffsetRef.current + 90;
        let matched = 0;
        for (let i = 0; i < Math.min(children.length, SECTION_TABS.length); i++) {
          const child = children[i] as HTMLElement;
          if (child.offsetLeft <= probeX) {
            matched = i;
          }
        }
        if (matched !== activeTabRef.current) {
          activeTabRef.current = matched;
          setActiveTabIdx(matched);
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Mouse-wheel scroll anywhere over the project info area glides cards horizontally right-to-left from behind the 3D disc
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      const wheelEvt = e as WheelEvent & { __wheelConsumedByDisc?: boolean };
      if (e.defaultPrevented || wheelEvt.__wheelConsumedByDisc) return;
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('header')) return;

      recomputeBounds();
      if (maxOffsetRef.current <= 0) return;

      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;

      e.preventDefault();
      targetOffsetRef.current = Math.max(
        0,
        Math.min(maxOffsetRef.current, targetOffsetRef.current + delta * 1.15),
      );
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [recomputeBounds]);

  const scrollToCard = (cardIndex: number) => {
    recomputeBounds();
    const strip = stripRef.current;
    if (!strip) return;
    const target = strip.children[cardIndex] as HTMLElement | undefined;
    if (target) {
      targetOffsetRef.current = Math.max(0, Math.min(maxOffsetRef.current, target.offsetLeft));
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    recomputeBounds();
    const t = e.touches[0];
    touchStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      offset: targetOffsetRef.current,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    const t = e.touches[0];
    const dx = touchStartRef.current.x - t.clientX;
    const dy = touchStartRef.current.y - t.clientY;
    if (Math.abs(dx) > Math.abs(dy) * 0.8) {
      targetOffsetRef.current = Math.max(
        0,
        Math.min(maxOffsetRef.current, touchStartRef.current.offset + dx * 1.15),
      );
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  return (
    <div className="w-full flex flex-col justify-center">
      {/* Upper Header & Tabs stay safely above the left zone (z-30) */}
      <div className="relative z-30 w-full lg:w-[54%] xl:w-[52%] pointer-events-auto">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span
            className="theme-transition inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10.5px] sm:text-[11px] font-semibold tracking-[0.06em] uppercase border"
            style={{
              backgroundColor: '#FBF1E4',
              borderColor: '#DEC09C',
              color: '#3D3229',
            }}
          >
            <span aria-hidden="true" style={{ color: '#D9822B' }}>★</span>
            <span>ARCHITECTURAL CAROUSEL • {displayedProject.classificationLabel}</span>
          </span>
          <span
            className="clay-pill theme-transition inline-flex items-center px-3 py-1 rounded-full font-mono-tech text-[10px] sm:text-[10.5px] font-semibold"
            style={{ color: 'var(--accent-primary)' }}
          >
            {displayedProject.year} · {displayedProject.location}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={displayedProject.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1
              className="font-display tracking-[0.025em] leading-[1.02] mb-2.5 uppercase"
              style={{
                fontSize: 'clamp(1.85rem, 3.4vw, 3.25rem)',
                color: 'var(--text-primary)',
                textWrap: 'balance',
              }}
            >
              {displayedProject.number} — {displayedProject.title}
            </h1>
          </motion.div>
        </AnimatePresence>

        {/* Quick-jump tabs + Mouse Scroll-only indicator (zero manual scrollbar) */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SECTION_TABS.map((tab, i) => {
              const isActive = activeTabIdx === i;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => scrollToCard(tab.cardIndex)}
                  className="px-2.5 sm:px-3 py-1 rounded-full text-[10.5px] sm:text-[11px] font-semibold cursor-pointer transition-all duration-200 border"
                  style={{
                    backgroundColor: isActive ? '#6342EB' : '#FFFDF8',
                    borderColor: isActive ? '#5234CC' : '#E2D0B9',
                    color: isActive ? '#ffffff' : 'var(--text-muted)',
                    boxShadow: isActive
                      ? '0 6px 14px -4px var(--shadow-accent)'
                      : '0 2px 6px rgba(74, 54, 34, 0.06)',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span
            className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-[0.08em]"
            style={{ color: '#8C4E12' }}
          >
            <Mouse size={13} />
            <span>Scroll Mouse Wheel to Slide Cards ←</span>
          </span>
        </div>
      </div>

      {/* MOUSE-WHEEL HORIZONTAL EXHIBITION RAIL (No manual scrollbar; cards emerge right-to-left from behind the z-20 3D disc) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={displayedProject.id}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 w-full lg:w-[88vw] xl:w-[85vw] max-w-[1340px] pointer-events-auto"
        >
          <div
            ref={viewportRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="overflow-hidden py-1 mb-2 touch-pan-y"
          >
            <div
              ref={stripRef}
              className="flex w-max gap-4 sm:gap-5 pr-4 lg:pr-10 will-change-transform"
            >
              {/* CARD 1: Overview, Brief & Specs */}
              <article className="shrink-0 w-[84vw] sm:w-[395px] min-h-[310px] sm:h-[380px] lg:h-[clamp(365px,calc(100vh-228px),490px)] clay-surface theme-transition rounded-[26px] p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="text-[10.5px] font-bold uppercase tracking-[0.11em]"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      01 · Spatial Brief & Overview
                    </span>
                    <Compass size={15} style={{ color: 'var(--accent-primary)' }} />
                  </div>
                  <p
                    className="text-[13px] sm:text-[14.5px] leading-[1.64]"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {displayedProject.description}
                  </p>
                </div>

                <div
                  className="grid grid-cols-2 gap-3.5 pt-3.5 border-t text-xs"
                  style={{ borderColor: 'rgba(24, 24, 27, 0.08)' }}
                >
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.09em]" style={{ color: 'var(--text-muted)' }}>
                      Discipline
                    </p>
                    <p className="font-semibold mt-0.5 leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {displayedProject.discipline}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.09em]" style={{ color: 'var(--text-muted)' }}>
                      Dimensions / Scale
                    </p>
                    <p className="font-mono-tech text-[11px] font-medium mt-0.5 leading-snug" style={{ color: 'var(--text-primary)' }}>
                      {displayedProject.dimensions}
                    </p>
                  </div>
                </div>
              </article>

              {/* CARD 2: Architectural Approach & Design Objectives */}
              <article className="shrink-0 w-[84vw] sm:w-[420px] min-h-[310px] sm:h-[380px] lg:h-[clamp(365px,calc(100vh-228px),490px)] clay-surface theme-transition rounded-[26px] p-5 sm:p-5.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="text-[10.5px] font-bold uppercase tracking-[0.11em]"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      02 · Architectural Approach
                    </span>
                    <Ruler size={15} style={{ color: 'var(--accent-primary)' }} />
                  </div>
                  <p className="text-xs sm:text-[13.5px] leading-[1.58] mb-2.5" style={{ color: 'var(--text-primary)' }}>
                    {displayedProject.architecturalApproach}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2.5 border-t" style={{ borderColor: 'rgba(24, 23, 21, 0.08)' }}>
                  <p className="text-[10px] font-bold uppercase tracking-[0.09em]" style={{ color: 'var(--text-muted)' }}>
                    Design Objectives
                  </p>
                  {displayedProject.designObjectives.map((obj, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-[11.5px] leading-snug">
                      <span className="font-mono-tech font-bold shrink-0" style={{ color: 'var(--accent-primary)' }}>
                        0{idx + 1}
                      </span>
                      <span style={{ color: 'var(--text-primary)' }}>{obj}</span>
                    </div>
                  ))}
                </div>
              </article>

              {/* CARD 3: Key Spatial Features */}
              <article className="shrink-0 w-[80vw] sm:w-[345px] min-h-[310px] sm:h-[380px] lg:h-[clamp(365px,calc(100vh-228px),490px)] clay-surface theme-transition rounded-[26px] p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="text-[10.5px] font-bold uppercase tracking-[0.11em]"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      03 · Key Spatial Features
                    </span>
                    <Sparkles size={15} style={{ color: 'var(--accent-primary)' }} />
                  </div>
                  <ul className="space-y-2">
                    {displayedProject.keyFeatures.map((feat, idx) => (
                      <li
                        key={idx}
                        className="clay-input rounded-2xl px-3.5 py-2 sm:py-2.5 text-xs sm:text-[13px] font-medium leading-snug"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              {/* CARD 4: Material Palette & Swatches */}
              <article className="shrink-0 w-[82vw] sm:w-[385px] min-h-[310px] sm:h-[380px] lg:h-[clamp(365px,calc(100vh-228px),490px)] clay-surface theme-transition rounded-[26px] p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className="text-[10.5px] font-bold uppercase tracking-[0.11em]"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      04 · Material Palette
                    </span>
                    <Layers size={15} style={{ color: 'var(--accent-primary)' }} />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    {displayedProject.materials.map((mat) => (
                      <div key={mat.name} className="clay-input rounded-2xl p-2.5 sm:p-3">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg shrink-0 border border-stone-200 shadow-xs"
                            style={{ backgroundColor: mat.hex }}
                          />
                          <span
                            className="font-mono-tech text-[10px] font-medium"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {mat.hex}
                          </span>
                        </div>
                        <p className="text-[12px] font-semibold leading-tight" style={{ color: 'var(--text-primary)' }}>
                          {mat.name}
                        </p>
                        <p className="text-[10px] leading-tight mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {mat.spec}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </article>

              {/* CARDS 5-9: Larger Architectural Drawings & Photographic Render Plates */}
              {displayedProject.galleryCards.map((card, idx) => (
                <article
                  key={card.id}
                  className="shrink-0 w-[84vw] sm:w-[410px] min-h-[310px] sm:h-[380px] lg:h-[clamp(365px,calc(100vh-228px),490px)] clay-surface theme-transition rounded-[26px] p-3 sm:p-3.5 flex flex-col justify-between"
                >
                  <div className="flex-1 min-h-0 w-full rounded-2xl overflow-hidden">
                    <GalleryCardVisual
                      project={displayedProject}
                      card={card}
                      compact={false}
                    />
                  </div>
                  <div className="px-1.5 pt-2 shrink-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-[13px] font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
                        {card.title}
                      </p>
                      <span className="font-mono-tech text-[10px] font-semibold shrink-0 mt-0.5" style={{ color: 'var(--accent-primary)' }}>
                        0{idx + 5}
                      </span>
                    </div>
                    <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {card.subtitle} · {card.caption}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Bottom Navigation: Previous / Next + Pagination Numbers + Status Indicator (z-30) */}
      <div className="relative z-30 w-full lg:w-[54%] xl:w-[52%] flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 pointer-events-auto">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={prevProject}
            className="clay-pill theme-transition inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-transform hover:-translate-y-0.5"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft size={13} />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={nextProject}
            className="clay-pill theme-transition inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-transform hover:-translate-y-0.5"
            style={{ color: 'var(--text-primary)' }}
          >
            <span>Next</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* Clickable 01 • 02 • 03 • 04 • 05 • 06 Pagination */}
        <div className="flex items-center gap-1 sm:gap-1.5 font-mono-tech text-xs px-1.5 sm:px-2">
          {visibleWheelProjects.map((p, idx) => {
            const isSel = p.id === selectedProjectId || p.id === displayedProject.id;
            return (
              <React.Fragment key={p.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProjectId(p.id);
                    setIsAutoRotating(false);
                  }}
                  className="cursor-pointer transition-colors px-1 py-0.5 rounded"
                  style={{
                    color: isSel ? 'var(--accent-primary)' : 'var(--text-muted)',
                    fontWeight: isSel ? 700 : 400,
                    opacity: isSel ? 1 : 0.65,
                  }}
                >
                  {p.number}
                </button>
                {idx < visibleWheelProjects.length - 1 && (
                  <span aria-hidden="true" style={{ color: 'var(--text-muted)', opacity: 0.45 }}>
                    •
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Interactive Slow Rotation Status Pill */}
        <button
          type="button"
          onClick={() => setIsAutoRotating(!isAutoRotating)}
          className="clay-pill theme-transition inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[10px] font-semibold tracking-[0.06em] uppercase cursor-pointer whitespace-nowrap"
          style={{ color: '#A56322' }}
        >
          <span>
            {isAutoRotating
              ? '• SLOW ROTATION ACTIVE •'
              : '• PAUSED ON ACTIVE •'}
          </span>
        </button>
      </div>
    </div>
  );
};
