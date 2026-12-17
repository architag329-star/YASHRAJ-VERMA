import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, SlidersHorizontal, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { GalleryCardVisual } from './GalleryCardVisual';

interface ProjectExplorerProps {
  onOpenEditor: () => void;
}

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({ onOpenEditor }) => {
  const { selectedProject, setIsExplorerOpen, explorerStartCardIdx, updateProject } = usePortfolio();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(explorerStartCardIdx);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftStartRef = useRef(0);

  const cards = selectedProject.galleryCards;

  const scrollToCard = (index: number, instant = false) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(cards.length - 1, index));
    setActiveIdx(clamped);
    const child = el.children[clamped] as HTMLElement | undefined;
    if (child) {
      el.scrollTo({
        left: child.offsetLeft - 32,
        behavior: instant ? 'auto' : 'smooth',
      });
    }
  };

  useEffect(() => {
    scrollToCard(explorerStartCardIdx, true);
  }, [explorerStartCardIdx, selectedProject.id]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY * 1.15;
      }
    };

    const onScroll = () => {
      const center = el.scrollLeft + el.clientWidth * 0.35;
      let closest = 0;
      let minDist = Infinity;
      Array.from(el.children).forEach((child, idx) => {
        const htmlChild = child as HTMLElement;
        const dist = Math.abs(htmlChild.offsetLeft - center);
        if (dist < minDist) {
          minDist = dist;
          closest = idx;
        }
      });
      setActiveIdx(closest);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('scroll', onScroll);
    };
  }, [cards.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsExplorerOpen(false);
      if (e.key === 'ArrowRight') scrollToCard(activeIdx + 1);
      if (e.key === 'ArrowLeft') scrollToCard(activeIdx - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx, setIsExplorerOpen]);

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, textarea, a')) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - (scrollContainerRef.current?.offsetLeft ?? 0);
    scrollLeftStartRef.current = scrollContainerRef.current?.scrollLeft ?? 0;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    scrollContainerRef.current.scrollLeft = scrollLeftStartRef.current - (x - startXRef.current) * 1.2;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
  };

  const handleCardUpload = (idx: number, dataUrl: string) => {
    const updatedCards = selectedProject.galleryCards.map((c, i) =>
      i === idx
        ? { ...c, imageUrl: dataUrl, caption: `${selectedProject.title} · ${c.title} (Uploaded)` }
        : c,
    );
    updateProject({ ...selectedProject, galleryCards: updatedCards });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-50 flex flex-col arch-grid-bg theme-transition"
      role="dialog"
      aria-modal="true"
      aria-label={`${selectedProject.title} project explorer`}
    >
      {/* Top Bar */}
      <div
        className="px-4 sm:px-8 pt-4 pb-3 border-b flex flex-wrap items-center justify-between gap-4"
        style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsExplorerOpen(false)}
            className="clay-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer hover:-translate-x-0.5 transition-transform"
            style={{ color: 'var(--text-primary)' }}
          >
            <ArrowLeft size={14} />
            <span>Back to Wheel</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="font-mono-tech font-bold" style={{ color: 'var(--accent-primary)' }}>
              {selectedProject.number}
            </span>
            <span>—</span>
            <span className="font-serif-display text-base font-semibold uppercase">
              {selectedProject.title}
            </span>
          </div>
        </div>

        {/* Plate Jump Tabs */}
        <div className="hidden xl:flex items-center gap-1 p-1 rounded-full clay-pill">
          {cards.map((c, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => scrollToCard(idx)}
                className="px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                  color: active ? '#ffffff' : 'var(--text-muted)',
                }}
              >
                {c.title}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenEditor}
            className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <SlidersHorizontal size={13} />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setIsExplorerOpen(false)}
            aria-label="Close project explorer"
            className="w-9 h-9 rounded-full clay-pill flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Horizontal Drag & Scroll Cards */}
      <div
        ref={scrollContainerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        className="flex-1 overflow-x-auto overflow-y-hidden arch-scroll-x flex items-stretch gap-6 sm:gap-8 px-6 sm:px-10 py-6 cursor-grab active:cursor-grabbing select-none"
      >
        {cards.map((card, idx) => (
          <section
            key={card.id}
            className="shrink-0 w-[88vw] md:w-[76vw] lg:w-[72vw] max-w-[1020px] clay-surface rounded-[30px] p-6 sm:p-8 lg:p-10 flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8 overflow-y-auto"
          >
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.12em] uppercase mb-2" style={{ color: 'var(--accent-primary)' }}>
                  <span className="font-mono-tech">0{idx + 1}</span>
                  <span>·</span>
                  <span>{card.subtitle}</span>
                </div>

                <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
                  {card.title}
                </h2>

                <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
                  {idx === 0 ? selectedProject.description : selectedProject.architecturalApproach}
                </p>

                {idx === 0 && (
                  <div className="mt-4 pt-4 border-t space-y-3" style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>
                          Dimensions
                        </p>
                        <p className="font-mono-tech font-medium mt-0.5">{selectedProject.dimensions}</p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.1em]" style={{ color: 'var(--text-muted)' }}>
                          Location
                        </p>
                        <p className="font-medium mt-0.5">{selectedProject.location}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] uppercase tracking-[0.1em] mb-1.5" style={{ color: 'var(--accent-primary)' }}>
                        Key Features
                      </p>
                      <ul className="space-y-1">
                        {selectedProject.keyFeatures.map((feat, fIdx) => (
                          <li key={fIdx} className="text-xs flex items-start gap-2">
                            <span className="font-mono-tech text-[10px]" style={{ color: 'var(--accent-primary)' }}>
                              0{fIdx + 1}
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {card.id === 'material_palette' && (
                  <div className="mt-4 pt-4 border-t space-y-2.5" style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}>
                    {selectedProject.materials.map((m) => (
                      <div key={m.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-4 h-4 rounded-md border border-white shadow-xs"
                            style={{ backgroundColor: m.hex }}
                          />
                          <span className="font-semibold">{m.name}</span>
                        </div>
                        <span style={{ color: 'var(--text-muted)' }}>{m.spec}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t flex items-center justify-between text-xs" style={{ borderColor: 'rgba(18, 34, 56, 0.08)', color: 'var(--text-muted)' }}>
                <span>{selectedProject.classificationLabel}</span>
                <span className="font-mono-tech">
                  Plate 0{idx + 1} / 0{cards.length}
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 min-h-[260px] h-full rounded-2xl overflow-hidden border border-white shadow-sm">
              <GalleryCardVisual
                project={selectedProject}
                card={card}
                onUploadImage={(dataUrl) => handleCardUpload(idx, dataUrl)}
              />
            </div>
          </section>
        ))}
      </div>

      {/* Footer Navigation */}
      <div
        className="px-6 sm:px-10 py-3.5 border-t flex items-center justify-between gap-4"
        style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}
      >
        <span className="text-xs hidden sm:block" style={{ color: 'var(--text-muted)' }}>
          Drag horizontally, scroll wheel, or press Left/Right arrow keys.
        </span>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            disabled={activeIdx === 0}
            onClick={() => scrollToCard(activeIdx - 1)}
            className="clay-pill inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>Previous Plate</span>
          </button>
          <button
            type="button"
            disabled={activeIdx === cards.length - 1}
            onClick={() => scrollToCard(activeIdx + 1)}
            className="clay-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
          >
            <span>Next Plate</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
