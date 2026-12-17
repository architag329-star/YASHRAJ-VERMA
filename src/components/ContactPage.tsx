import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Download, ExternalLink, Mail, MapPin, Pencil, Phone, Send } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';

interface ContactPageProps {
  compactHalf?: boolean;
}

export const ContactPage: React.FC<ContactPageProps> = ({ compactHalf = false }) => {
  const { contactProfile, updateContactProfile, aboutProfile } = usePortfolio();
  const [editingLinks, setEditingLinks] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) return;
    setSubmitted(true);
  };

  const handleDownloadResume = () => {
    if (aboutProfile.resumeDataUrl) {
      const a = document.createElement('a');
      a.href = aboutProfile.resumeDataUrl;
      a.download = aboutProfile.resumeFileName || 'Yashraj_Verma_Resume.pdf';
      a.click();
      return;
    }

    const primaryEdu = aboutProfile.education[0];
    const textContent = [
      `${aboutProfile.name} — ${aboutProfile.role} (${aboutProfile.rollNumber})`,
      primaryEdu ? `${primaryEdu.degree} · ${primaryEdu.institution}` : aboutProfile.institution,
      `Location: ${contactProfile.location}`,
      `Email: ${contactProfile.email}`,
      `Phone: ${contactProfile.phone}`,
    ].join('\n');

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Yashraj_Verma_Architecture_CV.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const isPlaceholderUrl = (val: string) => val.startsWith('[') || !val.includes('.');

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
      {/* Direct Contact Details Card */}
      <div className="clay-surface theme-transition rounded-[28px] p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <span
              className="clay-pill inline-block px-3.5 py-1 rounded-full text-[10px] font-semibold tracking-[0.14em] uppercase mb-2.5"
              style={{ color: 'var(--accent-primary)' }}
            >
              Contact & Collaboration
            </span>
            <h1
              className="font-serif-display font-semibold tracking-tight leading-[1.08]"
              style={{
                fontSize: 'clamp(1.75rem, 2.9vw, 2.45rem)',
                color: 'var(--text-primary)',
                textWrap: 'balance',
              }}
            >
              {contactProfile.heading}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setEditingLinks((prev) => !prev)}
            className="clay-pill inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            <Pencil size={11} />
            <span>{editingLinks ? 'Done' : 'Edit Details'}</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
          {aboutProfile.name} ({aboutProfile.role}, {aboutProfile.rollNumber}) — Open for architectural studio roles, technical drafting, BIM coordination, and 3D spatial visualization.
        </p>

        {editingLinks ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mb-5">
            <div>
              <label className="block mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                Email Address
              </label>
              <input
                type="text"
                value={contactProfile.email}
                onChange={(e) =>
                  updateContactProfile({ ...contactProfile, email: e.target.value })
                }
                className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                Contact Number
              </label>
              <input
                type="text"
                value={contactProfile.phone}
                onChange={(e) =>
                  updateContactProfile({ ...contactProfile, phone: e.target.value })
                }
                className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                LinkedIn URL
              </label>
              <input
                type="text"
                value={contactProfile.linkedinUrl}
                onChange={(e) =>
                  updateContactProfile({ ...contactProfile, linkedinUrl: e.target.value })
                }
                className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block mb-1 font-medium" style={{ color: 'var(--text-muted)' }}>
                Behance URL
              </label>
              <input
                type="text"
                value={contactProfile.behanceUrl}
                onChange={(e) =>
                  updateContactProfile({ ...contactProfile, behanceUrl: e.target.value })
                }
                className="clay-input w-full px-3.5 py-2.5 rounded-xl text-xs focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <a
              href={`mailto:${contactProfile.email}`}
              className="clay-input rounded-2xl p-3.5 block hover:opacity-90 transition-opacity"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: 'var(--accent-primary)' }}>
                <Mail size={12} />
                <span>Email</span>
              </div>
              <p className="text-xs font-semibold break-all" style={{ color: 'var(--text-primary)' }}>
                {contactProfile.email}
              </p>
            </a>

            <a
              href={`tel:${contactProfile.phone}`}
              className="clay-input rounded-2xl p-3.5 block hover:opacity-90 transition-opacity"
            >
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: 'var(--accent-primary)' }}>
                <Phone size={12} />
                <span>Contact No</span>
              </div>
              <p className="font-mono-tech text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                {contactProfile.phone}
              </p>
            </a>

            <div className="clay-input rounded-2xl p-3.5">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: 'var(--accent-primary)' }}>
                <MapPin size={12} />
                <span>Studio Base</span>
              </div>
              <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                {contactProfile.location}
              </p>
            </div>
          </div>
        )}

        {/* Social Links & Resume Download */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t" style={{ borderColor: 'rgba(18, 34, 56, 0.08)' }}>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: 'LinkedIn', value: contactProfile.linkedinUrl },
              { label: 'Behance', value: contactProfile.behanceUrl },
              { label: 'Instagram', value: contactProfile.instagramUrl },
            ].map((social) =>
              isPlaceholderUrl(social.value) ? (
                <span
                  key={social.label}
                  className="clay-pill px-3 py-1.5 rounded-full text-[11px] font-medium"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {social.label}
                </span>
              ) : (
                <a
                  key={social.label}
                  href={social.value.startsWith('http') ? social.value : `https://${social.value}`}
                  target="_blank"
                  rel="noreferrer"
                  className="clay-pill inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-semibold"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <span>{social.label}</span>
                  <ExternalLink size={10} />
                </a>
              ),
            )}
          </div>

          <button
            type="button"
            onClick={handleDownloadResume}
            className="clay-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-transform hover:-translate-y-0.5"
            style={{ color: 'var(--text-primary)' }}
          >
            <Download size={13} />
            <span>Download Resume</span>
          </button>
        </div>
      </div>

      {/* Message Form Card */}
      <div className="clay-surface theme-transition rounded-[28px] p-5 sm:p-7">
        {submitted ? (
          <div className="py-10 text-center max-w-md mx-auto">
            <div
              className="w-11 h-11 rounded-full mx-auto mb-3.5 flex items-center justify-center text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Check size={18} />
            </div>
            <h2 className="font-serif-display text-2xl font-semibold mb-1.5" style={{ color: 'var(--text-primary)' }}>
              Inquiry Prepared
            </h2>
            <p className="text-xs sm:text-sm mb-5" style={{ color: 'var(--text-muted)' }}>
              Thank you, {formState.name}. Your note regarding “{formState.subject || 'Architectural Inquiry'}” has been recorded in this session.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setFormState({ name: '', email: '', subject: '', message: '' });
              }}
              className="clay-btn-primary px-6 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
            >
              Send Another Note
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-semibold uppercase tracking-[0.1em] mb-1.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="Your full name"
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  className="clay-input w-full px-4 py-3 rounded-2xl text-sm focus:outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block text-[11px] font-semibold uppercase tracking-[0.1em] mb-1.5"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="name@studio.com"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  className="clay-input w-full px-4 py-3 rounded-2xl text-sm focus:outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="block text-[11px] font-semibold uppercase tracking-[0.1em] mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                placeholder="Architectural Role / Interior Collaboration / 3D Visualization"
                value={formState.subject}
                onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                className="clay-input w-full px-4 py-3 rounded-2xl text-sm focus:outline-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-[11px] font-semibold uppercase tracking-[0.1em] mb-1.5"
                style={{ color: 'var(--text-muted)' }}
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                placeholder="Share project brief, studio opportunity, or timelines..."
                value={formState.message}
                onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                className="clay-input w-full px-4 py-3 rounded-2xl text-sm focus:outline-none resize-none"
                style={{ color: 'var(--text-primary)' }}
              />
            </div>

            <div className="pt-1">
              <button
                type="submit"
                className="clay-btn-primary inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs font-semibold tracking-[0.08em] uppercase cursor-pointer transition-transform hover:-translate-y-0.5"
              >
                <span>Send Message</span>
                <Send size={14} />
              </button>
            </div>
          </form>
        )}
      </div>
    </motion.section>
  );
};
