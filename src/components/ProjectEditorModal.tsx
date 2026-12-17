import React, { useEffect, useState } from 'react';
import { RotateCcw, Save, X } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ArchitecturalProject, MiniatureArchetype, ProjectCategory } from '../types/portfolio';

interface ProjectEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ARCHETYPE_OPTIONS: { value: MiniatureArchetype; label: string }[] = [
  { value: 'bedroom_suite', label: 'Bedroom Suite (Curved Wall & Glass Blocks)' },
  { value: 'rooftop_terrace', label: 'Rooftop Terrace (Timber Pergola & Lounge)' },
  { value: 'living_lounge', label: 'Living Lounge (Curved Sofa & Bookshelf)' },
  { value: 'kitchen_dining', label: 'Kitchen & Dining (L-Cabinets & Table)' },
  { value: 'bathroom_spa', label: 'Bathroom & Spa (Freestanding Tub & Shower)' },
  { value: 'home_office', label: 'Home Office (Studio Desk & Library)' },
  { value: 'design_college', label: 'Design & Animation College' },
  { value: 'passive_housing', label: 'Passive Cooling Community Housing' },
  { value: 'architag_library', label: 'Architag Library Pavilion' },
  { value: 'residential_villa', label: 'Courtyard Residence Villa' },
  { value: 'sbi_alwar', label: 'Institutional Banking Pavilion' },
  { value: 'novanta_hospital', label: 'Healthcare Admin & BIM Cutaway' },
];

export const ProjectEditorModal: React.FC<ProjectEditorModalProps> = ({ isOpen, onClose }) => {
  const { selectedProject, updateProject, resetPortfolioToDefaults } = usePortfolio();
  const [draft, setDraft] = useState<ArchitecturalProject>(selectedProject);
  const [featuresText, setFeaturesText] = useState('');

  useEffect(() => {
    setDraft(selectedProject);
    setFeaturesText(selectedProject.keyFeatures.join('\n'));
  }, [selectedProject, isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProject({
      ...draft,
      keyFeatures: featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/35"
      role="dialog"
      aria-modal="true"
      aria-label="Edit project entry"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto clay-surface rounded-[28px] p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200/70">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase" style={{ color: 'var(--accent-primary)' }}>
              Portfolio Studio Editor
            </p>
            <h2 className="font-serif-display text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Edit Project · {draft.number}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="w-9 h-9 rounded-full clay-pill flex items-center justify-center cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Project Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                3D Wedge Curved Label
              </label>
              <input
                type="text"
                value={draft.wedgeLabel}
                onChange={(e) => setDraft({ ...draft, wedgeLabel: e.target.value })}
                className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Theme Category
              </label>
              <select
                value={draft.category}
                onChange={(e) =>
                  setDraft({ ...draft, category: e.target.value as ProjectCategory })
                }
                className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
              >
                <option value="internship">Internship (Blue)</option>
                <option value="academic">Academic (Violet)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Dimensions
              </label>
              <input
                type="text"
                value={draft.dimensions}
                onChange={(e) => setDraft({ ...draft, dimensions: e.target.value })}
                className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
                Location
              </label>
              <input
                type="text"
                value={draft.location}
                onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              3D Isometric Diorama Model
            </label>
            <select
              value={draft.archetype}
              onChange={(e) =>
                setDraft({ ...draft, archetype: e.target.value as MiniatureArchetype })
              }
              className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
            >
              {ARCHETYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Description
            </label>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
              className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Architectural Approach
            </label>
            <textarea
              rows={2}
              value={draft.architecturalApproach}
              onChange={(e) => setDraft({ ...draft, architecturalApproach: e.target.value })}
              className="clay-input w-full px-3.5 py-2.5 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-muted)' }}>
              Key Features (one per line)
            </label>
            <textarea
              rows={3}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                resetPortfolioToDefaults();
                onClose();
              }}
              className="clay-pill inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <RotateCcw size={13} />
              <span>Reset All Defaults</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="clay-pill px-4 py-2 rounded-full text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="clay-btn-primary inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold text-white cursor-pointer"
              >
                <Save size={14} />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
