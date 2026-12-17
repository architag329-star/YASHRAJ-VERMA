import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ABOUT_PROFILE,
  INITIAL_CONTACT_PROFILE,
  INITIAL_PROJECTS,
} from '../data/portfolioData';
import {
  AboutProfile,
  ArchitecturalProject,
  ContactProfile,
  PageView,
  ProjectCategory,
  ThemeMode,
} from '../types/portfolio';

const STORAGE_KEYS = {
  projects: 'yashraj_clay_projects_v4',
  about: 'yashraj_clay_about_v3',
  contact: 'yashraj_clay_contact_v3',
};

interface PortfolioContextValue {
  activePage: PageView;
  setActivePage: (page: PageView) => void;
  themeMode: ThemeMode;
  projects: ArchitecturalProject[];
  visibleWheelProjects: ArchitecturalProject[];
  selectedProject: ArchitecturalProject;
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  hoveredProjectId: string | null;
  setHoveredProjectId: (id: string | null) => void;
  displayedProject: ArchitecturalProject;
  isExplorerOpen: boolean;
  setIsExplorerOpen: (open: boolean) => void;
  explorerStartCardIdx: number;
  openExplorerAtCard: (cardIdx: number) => void;
  isAutoRotating: boolean;
  setIsAutoRotating: (rotating: boolean) => void;
  updateProject: (updated: ArchitecturalProject) => void;
  addProject: (category: ProjectCategory) => ArchitecturalProject;
  aboutProfile: AboutProfile;
  updateAboutProfile: (updated: AboutProfile) => void;
  contactProfile: ContactProfile;
  updateContactProfile: (updated: ContactProfile) => void;
  resetPortfolioToDefaults: () => void;
  nextProject: () => void;
  prevProject: () => void;
  storageNotice: string | null;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Internship Projects (Blue Shades) is active by default
  const [activePage, setActivePageState] = useState<PageView>('internship');
  const [lastWheelTheme, setLastWheelTheme] = useState<ThemeMode>('internship');

  const [projects, setProjects] = useState<ArchitecturalProject[]>(() =>
    safeLoad(STORAGE_KEYS.projects, INITIAL_PROJECTS),
  );
  const [aboutProfile, setAboutProfile] = useState<AboutProfile>(() =>
    safeLoad(STORAGE_KEYS.about, INITIAL_ABOUT_PROFILE),
  );
  const [contactProfile, setContactProfile] = useState<ContactProfile>(() =>
    safeLoad(STORAGE_KEYS.contact, INITIAL_CONTACT_PROFILE),
  );

  const [selectedProjectId, setSelectedProjectId] = useState<string>(INITIAL_PROJECTS[0].id);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  const [explorerStartCardIdx, setExplorerStartCardIdx] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [storageNotice, setStorageNotice] = useState<string | null>(null);

  const themeMode: ThemeMode = useMemo(() => {
    if (activePage === 'academic') return 'academic';
    if (activePage === 'internship') return 'internship';
    return lastWheelTheme;
  }, [activePage, lastWheelTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
  }, [themeMode]);

  const setActivePage = (page: PageView) => {
    setIsExplorerOpen(false);
    setHoveredProjectId(null);
    if (page === 'internship' || page === 'academic') {
      setLastWheelTheme(page);
    }
    setActivePageState(page);
  };

  const openExplorerAtCard = (cardIdx: number) => {
    setExplorerStartCardIdx(cardIdx);
    setIsExplorerOpen(true);
  };

  const visibleWheelProjects = useMemo(() => {
    const targetCategory: ProjectCategory =
      activePage === 'academic' ? 'academic' : activePage === 'internship' ? 'internship' : lastWheelTheme;
    return projects.filter((p) => p.category === targetCategory);
  }, [projects, activePage, lastWheelTheme]);

  useEffect(() => {
    if (
      visibleWheelProjects.length > 0 &&
      !visibleWheelProjects.some((p) => p.id === selectedProjectId)
    ) {
      setSelectedProjectId(visibleWheelProjects[0].id);
    }
  }, [visibleWheelProjects, selectedProjectId]);

  const selectedProject = useMemo(() => {
    return (
      visibleWheelProjects.find((p) => p.id === selectedProjectId) ??
      visibleWheelProjects[0] ??
      projects[0]
    );
  }, [visibleWheelProjects, selectedProjectId, projects]);

  const displayedProject = useMemo(() => {
    if (hoveredProjectId) {
      const hovered = visibleWheelProjects.find((p) => p.id === hoveredProjectId);
      if (hovered) return hovered;
    }
    return selectedProject;
  }, [hoveredProjectId, visibleWheelProjects, selectedProject]);

  const safeSave = (key: string, value: unknown) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      setStorageNotice(null);
    } catch {
      setStorageNotice(
        'Browser storage limit reached for large images. Changes remain active in this session.',
      );
    }
  };

  const updateProject = (updated: ArchitecturalProject) => {
    setProjects((prev) => {
      const next = prev.map((p) => (p.id === updated.id ? updated : p));
      safeSave(STORAGE_KEYS.projects, next);
      return next;
    });
  };

  const addProject = (category: ProjectCategory): ArchitecturalProject => {
    const catCount = projects.filter((p) => p.category === category).length + 1;
    const nextNum = String(catCount).padStart(2, '0');
    const id = `custom-project-${Date.now()}`;
    const newProj: ArchitecturalProject = {
      id,
      number: nextNum,
      title: `CUSTOM SPACE ${nextNum}`,
      wedgeLabel: `SPACE ${nextNum}`,
      category,
      classificationLabel:
        category === 'academic' ? 'Academic Studio · Custom' : 'Internship · Custom Space',
      discipline: 'Architectural Visualization',
      location: 'Jaipur [Editable]',
      year: '2025',
      dimensions: 'Custom Dimensions',
      archetype: category === 'academic' ? 'architag_library' : 'living_lounge',
      description:
        'Custom architectural space entry. Click Edit to customize description, dimensions, materials, and upload project plates.',
      architecturalApproach:
        'Customizable spatial strategy ready for plans, cross-sections, and renders.',
      designObjectives: ['Editable objective 01', 'Editable objective 02'],
      keyFeatures: ['Editable architectural feature 01', 'Editable architectural feature 02'],
      materials: [
        { name: 'Warm Oak', spec: 'Matte Finish', hex: '#D4A87C' },
        { name: 'Architectural Plaster', spec: 'Smooth Matte', hex: '#F2F4F7' },
      ],
      galleryCards: [
        {
          id: 'isometric_render',
          title: 'Isometric Room Render',
          subtitle: 'Axonometric View',
          caption: 'Primary Isometric Spatial Render',
        },
        {
          id: 'floor_plan',
          title: 'Floor Plan & Layout',
          subtitle: 'Scale 1:50',
          caption: 'Dimensioned Architectural Plan',
        },
        {
          id: 'cross_section',
          title: 'Axonometric Cross-Section',
          subtitle: 'Structural Elevation',
          caption: 'Sectional Heights & Daylight Cut',
        },
        {
          id: 'material_palette',
          title: 'Material Palette & Swatches',
          subtitle: 'Tactile Finishes',
          caption: 'Material Swatch Board',
        },
        {
          id: 'evening_study',
          title: 'Atmospheric Lighting Study',
          subtitle: 'Dusk Illumination',
          caption: 'Evening Warm Ambient Study',
        },
      ],
    };

    setProjects((prev) => {
      const next = [...prev, newProj];
      safeSave(STORAGE_KEYS.projects, next);
      return next;
    });
    setSelectedProjectId(id);
    return newProj;
  };

  const updateAboutProfile = (updated: AboutProfile) => {
    setAboutProfile(updated);
    safeSave(STORAGE_KEYS.about, updated);
  };

  const updateContactProfile = (updated: ContactProfile) => {
    setContactProfile(updated);
    safeSave(STORAGE_KEYS.contact, updated);
  };

  const resetPortfolioToDefaults = () => {
    localStorage.removeItem(STORAGE_KEYS.projects);
    localStorage.removeItem(STORAGE_KEYS.about);
    localStorage.removeItem(STORAGE_KEYS.contact);
    setProjects(INITIAL_PROJECTS);
    setAboutProfile(INITIAL_ABOUT_PROFILE);
    setContactProfile(INITIAL_CONTACT_PROFILE);
    setSelectedProjectId(INITIAL_PROJECTS[0].id);
    setStorageNotice(null);
  };

  const nextProject = () => {
    if (visibleWheelProjects.length === 0) return;
    const idx = visibleWheelProjects.findIndex((p) => p.id === selectedProject.id);
    const nextIdx = (idx + 1) % visibleWheelProjects.length;
    setSelectedProjectId(visibleWheelProjects[nextIdx].id);
  };

  const prevProject = () => {
    if (visibleWheelProjects.length === 0) return;
    const idx = visibleWheelProjects.findIndex((p) => p.id === selectedProject.id);
    const prevIdx = (idx - 1 + visibleWheelProjects.length) % visibleWheelProjects.length;
    setSelectedProjectId(visibleWheelProjects[prevIdx].id);
  };

  return (
    <PortfolioContext.Provider
      value={{
        activePage,
        setActivePage,
        themeMode,
        projects,
        visibleWheelProjects,
        selectedProject,
        selectedProjectId,
        setSelectedProjectId,
        hoveredProjectId,
        setHoveredProjectId,
        displayedProject,
        isExplorerOpen,
        setIsExplorerOpen,
        explorerStartCardIdx,
        openExplorerAtCard,
        isAutoRotating,
        setIsAutoRotating,
        updateProject,
        addProject,
        aboutProfile,
        updateAboutProfile,
        contactProfile,
        updateContactProfile,
        resetPortfolioToDefaults,
        nextProject,
        prevProject,
        storageNotice,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used within PortfolioProvider');
  }
  return ctx;
}
