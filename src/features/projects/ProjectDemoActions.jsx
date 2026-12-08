import React, { useState } from 'react';
import { Download, ExternalLink, BookOpen } from 'lucide-react';
import {
  DEMO_TYPES,
  getDefaultDownloadLabel,
  getProjectDemoType,
  getProjectSlug,
  hasInstallationGuide,
  isLiveDemoUrl,
  isValidDemoUrl,
} from './projectDemoUtils.js';

export default function ProjectDemoActions({ project, compact = false }) {
  const [downloadStarted, setDownloadStarted] = useState(false);
  const type = getProjectDemoType(project);
  const href = project.demoUrl || project.demo || '';
  const guideAvailable = hasInstallationGuide(project.installationGuide);
  const buttonClass = compact
    ? 'min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-heading text-slate-950 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] transition-all duration-200 hover:scale-[1.02] active:scale-95'
    : 'min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold font-heading text-slate-950 bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] transition-all duration-200 hover:scale-[1.01] active:scale-95';

  if (type === DEMO_TYPES.LIVE && isLiveDemoUrl(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass}>
        <ExternalLink size={compact ? 14 : 15} /> {project.demoButtonLabel?.trim() || 'Live Demo'}
      </a>
    );
  }

  if (type !== DEMO_TYPES.DOWNLOADABLE || !isValidDemoUrl(href)) return null;
  const format = project.demoFileFormat || '';
  const platformLabel = [project.demoPlatform, format].filter(Boolean).join(' · ');
  const label = project.demoButtonLabel?.trim() || getDefaultDownloadLabel(project.demoPlatform, format);
  const sourceUrl = isValidDemoUrl(project.demoSource) ? project.demoSource : '';
  const guideUrl = `/projects/${encodeURIComponent(getProjectSlug(project))}/install`;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => setDownloadStarted(true)}
        className={buttonClass}
        aria-label={`${label}${platformLabel ? ` (${platformLabel})` : ''}`}
      >
        <Download size={compact ? 14 : 15} /> {label}
      </a>
      {platformLabel && <span className="text-xs text-slate-400">{platformLabel}</span>}
      {project.demoVersion && <span className="text-xs text-slate-400">v{project.demoVersion}</span>}
      {project.demoFileSize && <span className="text-xs text-slate-400">{project.demoFileSize}</span>}
      {!compact && sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-[var(--accent-primary)] underline underline-offset-2">Download source</a>}
      {guideAvailable && (
        <a href={guideUrl} className={compact
          ? 'min-h-[40px] inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-white/5 border border-white/10 hover:bg-white/10'
          : 'min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 bg-white/5 border border-white/10 hover:bg-white/10'}>
          <BookOpen size={compact ? 14 : 15} /> Installation Guide
        </a>
      )}
      {downloadStarted && <span role="status" aria-live="polite" className="w-full text-xs text-[var(--accent-primary)]">Download link opened. Your download should start shortly.</span>}
    </div>
  );
}
