import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  Download,
  GraduationCap,
  Layers,
  Mail,
  Phone,
  Send,
  Sparkles,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

const CV_ASSET_PATH = '/assets/aistudio/image_1e8842e1.png';

const PortraitCropCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = CV_ASSET_PATH;
    img.onload = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Crop tight portrait frame around Yashraj's head & shoulders from CV (932x608)
      const sx = 152;
      const sy = 64;
      const sw = 141;
      const sh = 183;

      // Draw onto offscreen canvas to seamlessly replace CV orange stripe backdrop with transparent/studio neutral
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const offCtx = off.getContext('2d');
      if (!offCtx) return;

      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      const frame = offCtx.getImageData(0, 0, w, h);
      const d = frame.data;

      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        // Detect orange band pixels or near-pure white outer pixels
        const isOrange = r > 185 && g > 70 && g < 165 && b < 95 && r - b > 95;
        const isPureWhite = r > 246 && g > 246 && b > 246;
        if (isOrange || isPureWhite) {
          d[i + 3] = 0;
        }
      }
      offCtx.putImageData(frame, 0, 0);

      // Soft studio backdrop matching Warm Ivory & Peach palette
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#FFFDF8');
      grad.addColorStop(1, '#F3E1CA');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(off, 0, 0);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={280}
      height={340}
      aria-label="Yashraj Verma portrait"
      className="w-full h-full object-cover"
    />
  );
};

interface AboutPageProps {
  compactHalf?: boolean;
}

export const AboutPage: React.FC<AboutPageProps> = ({ compactHalf = false }) => {
  const { aboutProfile, updateAboutProfile, contactProfile, setActivePage } = usePortfolio();
  const portraitInputRef = useRef<HTMLInputElement>(null);
  const [selectedPhilId, setSelectedPhilId] = useState(
    aboutProfile.philosophyCards[0]?.id ?? '',
  );

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [sent, setSent] = useState(false);

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateAboutProfile({ ...aboutProfile, portraitUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadResume = () => {
    if (aboutProfile.resumeDataUrl) {
      const a = document.createElement('a');
      a.href = aboutProfile.resumeDataUrl;
      a.download = aboutProfile.resumeFileName || 'Yashraj_Verma_Resume.pdf';
      a.click();
      return;
    }

    const lines = [
      `${aboutProfile.name} — ${aboutProfile.role} (${aboutProfile.rollNumber})`,
      `${aboutProfile.department}, ${aboutProfile.institution}`,
      `DOB: ${aboutProfile.dob} · CGPA: ${aboutProfile.cgpa}`,
      `Email: ${contactProfile.email} · Contact: ${contactProfile.phone}`,
      '',
      'ABOUT',
      aboutProfile.bio,
      '',
      'EDUCATION',
      ...aboutProfile.education.map(
        (ed) => `- ${ed.degree} — ${ed.institution}${ed.note ? ` (${ed.note})` : ''}`,
      ),
      '',
      'WORK EXPERIENCE',
      `${aboutProfile.workExperience.role} (${aboutProfile.workExperience.period})`,
      aboutProfile.workExperience.mentorAndFirm,
      aboutProfile.workExperience.summary,
      'Projects: ' + aboutProfile.workExperience.projects.join(', '),
      '',
      'DIGITAL SKILLS',
      ...aboutProfile.digitalSkills.map((g) => `- ${g.category}: ${g.tools.join(', ')}`),
      '',
      'ACADEMIC PROJECTS (SEMESTERS 1-9)',
      ...aboutProfile.academicSemesters.map((s) => `- ${s.semester}: ${s.title} (${s.location})`),
      '',
      'INTERESTS',
      aboutProfile.interests.join(' · '),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Yashraj_Verma_Architecture_CV.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) return;
    setSent(true);
  };

  const activePhil =
    aboutProfile.philosophyCards.find((p) => p.id === selectedPhilId) ??
    aboutProfile.philosophyCards[0];

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className={`w-full pointer-events-auto space-y-5 pb-12 sm:pb-14 transition-all duration-300 ${
        compactHalf ? 'lg:w-[48%] xl:w-[48%]' : 'lg:w-[58%] xl:w-[56%]'
      }`}
    >
      {/* 1. IDENTITY, PORTRAIT & BIO CARD */}
      <div className="clay-surface theme-transition rounded-[28px] p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center mb-5">
          {/* Clay Portrait Frame using attached CV portrait crop or custom upload */}
          <div className="relative shrink-0">
            <div className="w-28 h-32 sm:w-32 sm:h-38 rounded-[24px] clay-input overflow-hidden flex items-center justify-center relative">
              {aboutProfile.portraitUrl ? (
                <img
                  src={aboutProfile.portraitUrl}
                  alt="Yashraj Verma portrait"
                  className="w-full h-full object-cover"
                />
              ) : (
                <PortraitCropCanvas />
              )}
            </div>
            <input
              ref={portraitInputRef}
              type="file"
              accept="image/*"
              onChange={handlePortraitUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => portraitInputRef.current?.click()}
              className="mt-2 w-full clay-pill inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold cursor-pointer"
              style={{ color: 'var(--accent-primary)' }}
            >
              <Upload size={10} />
              <span>{aboutProfile.portraitUrl ? 'Change' : 'Upload Photo'}</span>
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="clay-pill inline-block px-3 py-1 rounded-full text-[10px] font-semibold tracking-[0.12em] uppercase"
                style={{ color: 'var(--accent-primary)' }}
              >
                About · Architect Profile
              </span>
              <span
                className="font-mono-tech text-[11px] font-medium px-2.5 py-0.5 rounded-full clay-input"
                style={{ color: 'var(--text-primary)' }}
              >
                {aboutProfile.rollNumber}
              </span>
            </div>

            <h1
              className="font-serif-display text-2xl sm:text-3xl font-semibold tracking-tight leading-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {aboutProfile.name}
            </h1>
            <p className="text-sm font-semibold mt-0.5" style={{ color: 'var(--accent-primary)' }}>
              {aboutProfile.role}
            </p>
            <p className="text-xs leading-relaxed mt-1.5" style={{ color: 'var(--text-muted)' }}>
              {aboutProfile.department}
              <br />
              {aboutProfile.institution}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-[11px]">
              <span className="font-mono-tech" style={{ color: 'var(--text-primary)' }}>
                DOB: {aboutProfile.dob}
              </span>
              <span className="font-mono-tech font-semibold" style={{ color: 'var(--accent-primary)' }}>
                CGPA: {aboutProfile.cgpa}
              </span>
              <a
                href={`mailto:${contactProfile.email}`}
                className="inline-flex items-center gap-1 font-medium hover:underline"
                style={{ color: 'var(--text-primary)' }}
              >
                <Mail size={11} style={{ color: 'var(--accent-primary)' }} />
                <span>{contactProfile.email}</span>
              </a>
              <span className="inline-flex items-center gap-1 font-mono-tech" style={{ color: 'var(--text-primary)' }}>
                <Phone size={11} style={{ color: 'var(--accent-primary)' }} />
                <span>{contactProfile.phone}</span>
              </span>
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-[13.5px] leading-[1.68] mb-5" style={{ color: 'var(--text-primary)' }}>
          {aboutProfile.bio}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleDownloadResume}
            className="clay-btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer transition-transform hover:-translate-y-0.5"
          >
            <Download size={14} />
            <span>Download Resume</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('internship')}
            className="clay-pill px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer transition-transform hover:-translate-y-0.5"
            style={{ color: 'var(--text-primary)' }}
          >
            Explore 3D Projects →
          </button>
        </div>
      </div>

      {/* 2. EDUCATION & WORK EXPERIENCE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Education */}
        <div className="clay-surface theme-transition rounded-[26px] p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-3.5">
            <GraduationCap size={16} style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-serif-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Education
            </h2>
          </div>

          <div className="space-y-3.5 divide-y" style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}>
            {aboutProfile.education.map((edu, idx) => (
              <div key={`${edu.degree}-${idx}`} className={idx > 0 ? 'pt-3' : ''}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs sm:text-[13px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {edu.degree}
                  </h3>
                  {edu.note && (
                    <span
                      className="font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded-full clay-pill shrink-0"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      {edu.note}
                    </span>
                  )}
                </div>
                <p className="text-[11px] leading-relaxed mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {edu.institution}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Digital Skills & Manual + Interests */}
        <div className="clay-surface theme-transition rounded-[26px] p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3.5">
              <Layers size={16} style={{ color: 'var(--accent-primary)' }} />
              <h2 className="font-serif-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Digital & Manual Skills
              </h2>
            </div>
            <div className="space-y-2">
              {aboutProfile.digitalSkills.map((group) => (
                <div key={group.category} className="flex items-baseline justify-between gap-3 text-xs">
                  <span className="font-semibold shrink-0" style={{ color: 'var(--text-primary)' }}>
                    {group.category}
                  </span>
                  <span className="text-right text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {group.tools.join(' · ')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t" style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}>
            <div className="flex items-center gap-1.5 mb-2">
              <Sparkles size={13} style={{ color: 'var(--accent-primary)' }} />
              <span className="text-[10px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--accent-primary)' }}>
                Interests
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {aboutProfile.interests.map((interest) => (
                <span
                  key={interest}
                  className="clay-pill px-3 py-1 rounded-full text-[11px] font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. WORK EXPERIENCE — AXES ARCHITECTS */}
      <div className="clay-surface theme-transition rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <Briefcase size={16} style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-serif-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Work Experience — {aboutProfile.workExperience.role}
            </h2>
          </div>
          <span
            className="font-mono-tech text-[11px] font-semibold px-3 py-1 rounded-full clay-pill"
            style={{ color: 'var(--accent-primary)' }}
          >
            {aboutProfile.workExperience.period}
          </span>
        </div>

        <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          {aboutProfile.workExperience.mentorAndFirm}
        </p>
        <p className="text-xs leading-relaxed mb-4" style={{ color: 'var(--text-muted)' }}>
          {aboutProfile.workExperience.summary}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {aboutProfile.workExperience.projects.map((proj) => (
            <div
              key={proj}
              className="clay-input rounded-xl px-3.5 py-2 text-xs font-medium flex items-center justify-between gap-2"
              style={{ color: 'var(--text-primary)' }}
            >
              <span className="leading-snug">{proj}</span>
              <span className="text-[10px] font-semibold shrink-0" style={{ color: 'var(--accent-primary)' }}>
                Axes
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 4. ACADEMIC PROJECTS TIMELINE (SEMESTERS 1 - 9) */}
      <div className="clay-surface theme-transition rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen size={16} style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-serif-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Academic Projects · MNIT Jaipur (Semesters 1–9)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePage('academic')}
            className="clay-pill px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer"
            style={{ color: 'var(--accent-primary)' }}
          >
            Open Academic Wheel →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {aboutProfile.academicSemesters.map((item, idx) => (
            <div
              key={`${item.semester}-${idx}`}
              className="clay-input rounded-xl px-3.5 py-2.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.06em]"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {item.semester}
                </span>
                <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {item.location}
                </span>
              </div>
              <p className="text-xs font-semibold mt-0.5 leading-snug" style={{ color: 'var(--text-primary)' }}>
                {item.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 5. DESIGN PHILOSOPHY + QUICK INQUIRY */}
      <div className="clay-surface theme-transition rounded-[26px] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <Award size={16} style={{ color: 'var(--accent-primary)' }} />
            <h2 className="font-serif-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Design Philosophy
            </h2>
          </div>
          <span className="font-mono-tech text-[10px]" style={{ color: 'var(--text-muted)' }}>
            Select a pillar
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3.5">
          {aboutProfile.philosophyCards.map((card) => {
            const active = card.id === activePhil?.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setSelectedPhilId(card.id)}
                className="rounded-2xl p-3 text-left cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
                style={{
                  backgroundColor: card.tintHex,
                  border: active
                    ? '2px solid var(--accent-primary)'
                    : '1.5px solid rgba(255,255,255,0.9)',
                  boxShadow: active
                    ? '0 10px 20px -10px var(--shadow-accent), inset 0 2px 4px rgba(255,255,255,0.9)'
                    : '0 6px 14px -10px var(--shadow-color), inset 0 2px 4px rgba(255,255,255,0.85)',
                }}
              >
                <p
                  className="font-mono-tech text-[9px] uppercase tracking-[0.08em] mb-1"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {card.principle}
                </p>
                <h3
                  className="font-serif-display text-xs sm:text-sm font-semibold leading-snug"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {card.title}
                </h3>
              </button>
            );
          })}
        </div>

        {activePhil && (
          <div className="clay-input rounded-2xl p-3.5 text-xs leading-relaxed mb-5" style={{ color: 'var(--text-primary)' }}>
            <span className="font-semibold" style={{ color: 'var(--accent-primary)' }}>
              {activePhil.title}:{' '}
            </span>
            {activePhil.detail}
          </div>
        )}

        {/* Quick Inquiry Strip */}
        <div className="pt-4 border-t" style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}>
          <h3 className="font-serif-display text-base font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            Direct Studio Inquiry
          </h3>
          {sent ? (
            <div className="clay-input rounded-2xl p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs">
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                >
                  <Check size={14} />
                </span>
                <span style={{ color: 'var(--text-primary)' }}>
                  Thank you, {formState.name}. Note saved for Yashraj Verma.
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setFormState({ name: '', email: '', message: '' });
                }}
                className="clay-pill px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer shrink-0"
              >
                New Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSend} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={formState.name}
                onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                className="sm:col-span-3 clay-input px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={formState.email}
                onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                className="sm:col-span-4 clay-input px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
              <input
                type="text"
                required
                placeholder="Brief message..."
                value={formState.message}
                onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                className="sm:col-span-3 clay-input px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
              <button
                type="submit"
                className="sm:col-span-2 clay-btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <span>Send</span>
                <Send size={12} />
              </button>
            </form>
          )}
        </div>
      </div>
    </motion.section>
  );
};
