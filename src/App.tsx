import React, { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Navbar } from './components/Navbar';
import { ProjectWheel3D } from './components/ProjectWheel3D';
import { ProjectInfoPanel } from './components/ProjectInfoPanel';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { CanvasDoodles } from './components/CanvasDoodles';

const PortfolioWorkspace: React.FC = () => {
  const {
    activePage,
    themeMode,
    visibleWheelProjects,
    selectedProjectId,
    setSelectedProjectId,
    hoveredProjectId,
    setHoveredProjectId,
    isAutoRotating,
    setIsAutoRotating,
    nextProject,
    prevProject,
    storageNotice,
  } = usePortfolio();

  const [isModelInspected, setIsModelInspected] = useState(false);

  const isWheelPage = activePage === 'internship' || activePage === 'academic';
  const isCompactWheel = !isWheelPage;

  // Exit zoomed model inspection automatically when navigating to Projects pages
  useEffect(() => {
    if (isWheelPage) {
      setIsModelInspected(false);
    }
  }, [activePage, isWheelPage]);

  // Keyboard shortcuts: Left/Right on Projects, Escape to exit zoomed model inspection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;
      if (e.key === 'Escape' && isModelInspected) {
        setIsModelInspected(false);
        return;
      }
      if (!isWheelPage) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        nextProject();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        prevProject();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWheelPage, isModelInspected, nextProject, prevProject]);

  return (
    <div className="relative min-h-screen w-full arch-grid-bg theme-transition overflow-x-hidden">
      {/* Subtle Perimeter Sketchbook Doodles */}
      <CanvasDoodles />

      {/* Fixed Floating Header */}
      <Navbar />

      <main className="relative min-h-screen w-full flex flex-col lg:block">
        {/* Persistent 3D Showcase Layer (z-20 so horizontal project cards emerge from BEHIND the disc; z-30 when zoomed in on right half / mobile top on About/Contact) */}
        <div
          className={
            isCompactWheel && isModelInspected
              ? 'relative h-[46vh] min-h-[340px] sm:h-[50vh] lg:h-screen lg:fixed lg:inset-0 w-full z-30 mt-16 lg:mt-0 pointer-events-none'
              : isCompactWheel
                ? 'relative h-[250px] sm:h-[290px] lg:h-screen lg:fixed lg:inset-0 w-full z-20 mt-16 lg:mt-0 pointer-events-none'
                : 'relative h-[300px] sm:h-[370px] lg:h-screen lg:fixed lg:inset-0 w-full z-20 mt-16 lg:mt-0 pointer-events-none'
          }
        >
          <ProjectWheel3D
            projects={visibleWheelProjects}
            selectedProjectId={selectedProjectId}
            hoveredProjectId={hoveredProjectId}
            themeMode={themeMode}
            isAutoRotating={isAutoRotating}
            compactMode={isCompactWheel}
            isInspected={isModelInspected}
            onToggleInspect={setIsModelInspected}
            onSelectProject={(id) => {
              setSelectedProjectId(id);
              if (!isCompactWheel) {
                setIsAutoRotating(false);
              }
            }}
            onHoverProject={setHoveredProjectId}
            onToggleAutoRotate={() => setIsAutoRotating(!isAutoRotating)}
            onSyncApexProject={(id) => setSelectedProjectId(id)}
          />
        </div>

        {/* Left Content Column (Horizontal Monograph Rail on Projects, or About/Contact panels kept visible alongside half-page inspection) */}
        <div
          className={`relative z-10 w-full px-3 sm:px-5 lg:px-5 pointer-events-none ${
            isWheelPage
              ? 'pt-1 pb-4 lg:pt-[70px] lg:pb-3 lg:min-h-screen flex items-center'
              : 'pt-2 pb-6 lg:pt-[74px] lg:pb-6'
          }`}
        >
          <AnimatePresence mode="wait">
            {isWheelPage ? (
              <ProjectInfoPanel key="projects-panel" />
            ) : activePage === 'about' ? (
              <AboutPage key="about-panel" compactHalf={isModelInspected} />
            ) : (
              <ContactPage key="contact-panel" compactHalf={isModelInspected} />
            )}
          </AnimatePresence>
        </div>
      </main>

      {storageNotice && (
        <div className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-2xl bg-white/95 shadow-lg border border-amber-200 text-xs text-amber-900 max-w-xs">
          {storageNotice}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <PortfolioProvider>
      <PortfolioWorkspace />
    </PortfolioProvider>
  );
}
