import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { ArchitecturalProject, ProjectGalleryCard } from '../types/portfolio';

interface GalleryCardVisualProps {
  project: ArchitecturalProject;
  card: ProjectGalleryCard;
  compact?: boolean;
  onUploadImage?: (dataUrl: string) => void;
}

export const GalleryCardVisual: React.FC<GalleryCardVisualProps> = ({
  project,
  card,
  compact = false,
  onUploadImage,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadImage) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImgFailed(false);
        onUploadImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Uploaded / explicit image override
  if (card.imageUrl && !imgFailed) {
    return (
      <div className="relative w-full h-full rounded-2xl overflow-hidden bg-white flex flex-col">
        <div className="relative flex-1 min-h-0 overflow-hidden">
          <img
            src={card.imageUrl}
            alt={card.caption}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
        {!compact && onUploadImage && (
          <div className="px-3.5 py-2.5 bg-white/95 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              {card.caption}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--text-primary)' }}
            >
              <Upload size={11} />
              Replace
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden flex flex-col justify-between bg-white/90">
      <div className="relative flex-1 min-h-0 w-full flex items-center justify-center p-2.5">
        {card.id === 'isometric_render' && (
          <svg viewBox="0 0 240 150" className="w-full h-full" aria-hidden="true">
            <defs>
              <linearGradient id={`iso-bg-${project.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="var(--accent-soft)" />
              </linearGradient>
            </defs>
            <rect width="240" height="150" rx="12" fill={`url(#iso-bg-${project.id})`} />
            {/* Axonometric room shell */}
            <polygon points="120,26 196,62 120,98 44,62" fill="#EDE4D5" opacity="0.95" />
            <polygon points="44,62 120,26 120,76 44,112" fill="#EFE9FC" stroke="#FFFDF8" strokeWidth="1.5" />
            <polygon points="120,26 196,62 196,112 120,76" fill="#FAF4EB" stroke="#FFFDF8" strokeWidth="1.5" />
            {/* Glass block grid motif */}
            <g stroke="#FFFFFF" strokeWidth="0.9" fill="#FFFFFF" fillOpacity="0.45">
              <rect x="66" y="54" width="32" height="28" transform="skewY(-25)" />
            </g>
            {/* Isometric bed / furniture block */}
            <polygon points="116,66 154,84 128,98 90,80" fill="#FFFFFF" stroke="var(--accent-primary)" strokeWidth="1.2" />
            <polygon points="90,80 128,98 128,110 90,92" fill="var(--accent-primary)" opacity="0.82" />
            <polygon points="128,98 154,84 154,96 128,110" fill="var(--accent-deep)" opacity="0.72" />
            {/* Pendant lamp */}
            <line x1="120" y1="22" x2="120" y2="48" stroke="var(--text-muted)" strokeWidth="1" />
            <circle cx="120" cy="52" r="7" fill="#FFE6B3" stroke="#E6BA72" strokeWidth="1" />
          </svg>
        )}

        {card.id === 'floor_plan' && (
          <svg viewBox="0 0 240 150" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="150" rx="12" fill="#FCF8F0" />
            <g stroke="var(--accent-primary)" fill="none" strokeWidth="1.2" opacity="0.82">
              <rect x="34" y="24" width="172" height="102" strokeWidth="2.2" />
              <line x1="108" y1="24" x2="108" y2="96" />
              <line x1="108" y1="76" x2="206" y2="76" strokeDasharray="4 3" />
              <rect x="132" y="34" width="54" height="36" fill="var(--accent-soft)" fillOpacity="0.6" />
              <rect x="46" y="36" width="44" height="42" fill="var(--accent-soft)" fillOpacity="0.45" />
              <path d="M 108 96 A 26 26 0 0 1 134 122" strokeDasharray="3 2" />
              {/* Dimension lines */}
              <line x1="34" y1="136" x2="206" y2="136" strokeWidth="0.7" opacity="0.6" />
              <line x1="22" y1="24" x2="22" y2="126" strokeWidth="0.7" opacity="0.6" />
            </g>
            <text x="120" y="145" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--text-primary)" fontFamily="JetBrains Mono, monospace">
              {project.dimensions}
            </text>
          </svg>
        )}

        {card.id === 'cross_section' && (
          <svg viewBox="0 0 240 150" className="w-full h-full" aria-hidden="true">
            <rect width="240" height="150" rx="12" fill="#F9F3FA" />
            {/* Structural slab & walls */}
            <rect x="28" y="108" width="184" height="12" fill="var(--accent-deep)" opacity="0.75" />
            <rect x="36" y="32" width="10" height="76" fill="var(--accent-primary)" opacity="0.85" />
            <rect x="194" y="32" width="10" height="76" fill="var(--accent-primary)" opacity="0.85" />
            <rect x="32" y="24" width="176" height="10" fill="var(--accent-deep)" opacity="0.8" />
            {/* Daylight vector arrows */}
            <g stroke="var(--accent-secondary)" strokeWidth="1.2" strokeDasharray="3 3">
              <line x1="46" y1="46" x2="150" y2="102" />
              <line x1="46" y1="64" x2="115" y2="104" />
            </g>
            {/* Interior human scale & furniture silhouette */}
            <rect x="112" y="88" width="54" height="20" rx="3" fill="var(--accent-soft)" stroke="var(--accent-primary)" strokeWidth="1" />
            <circle cx="80" cy="64" r="5" fill="var(--text-muted)" opacity="0.55" />
            <line x1="80" y1="70" x2="80" y2="108" stroke="var(--text-muted)" strokeWidth="2.5" opacity="0.55" />
          </svg>
        )}

        {card.id === 'material_palette' && (
          <div className="w-full h-full rounded-xl p-3 bg-white/95 flex flex-col justify-between">
            <div className="grid grid-cols-2 gap-2 flex-1">
              {project.materials.slice(0, 4).map((mat) => (
                <div
                  key={mat.name}
                  className="rounded-xl p-2 flex flex-col justify-end border border-slate-100 shadow-xs"
                  style={{ backgroundColor: mat.hex }}
                >
                  <span className="inline-block px-1.5 py-0.5 rounded bg-white/88 text-[9px] font-semibold truncate text-slate-900">
                    {mat.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {card.id === 'evening_study' && (
          <svg viewBox="0 0 240 150" className="w-full h-full" aria-hidden="true">
            <defs>
              <radialGradient id={`dusk-${project.id}`} cx="50%" cy="42%" r="55%">
                <stop offset="0%" stopColor="#FFE6AE" stopOpacity="0.96" />
                <stop offset="50%" stopColor="#6D4CEB" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#261C4D" stopOpacity="0.96" />
              </radialGradient>
            </defs>
            <rect width="240" height="150" rx="12" fill={`url(#dusk-${project.id})`} />
            <polygon points="120,38 188,70 120,104 52,70" fill="#322266" opacity="0.58" />
            <circle cx="120" cy="54" r="14" fill="#FFF3D1" opacity="0.92" />
            <circle cx="76" cy="78" r="6" fill="#FFD993" opacity="0.85" />
            <rect x="96" y="76" width="48" height="22" rx="4" fill="#F6EDE0" opacity="0.85" />
          </svg>
        )}
      </div>

      {!compact && onUploadImage && (
        <div className="px-3.5 py-2.5 bg-white/95 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
            {card.caption}
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer shrink-0"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--text-primary)' }}
          >
            <Upload size={11} />
            Upload
          </button>
        </div>
      )}
    </div>
  );
};
