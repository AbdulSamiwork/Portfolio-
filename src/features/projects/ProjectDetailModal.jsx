import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, Github, CheckCircle2, Share2, Copy, Check } from 'lucide-react';
import ProjectDemoActions from './ProjectDemoActions.jsx';
import { getProjectCategoryLabel } from './projectCategories.js';

export default function ProjectDetailModal({ project, onClose }) {
  const [copied, setCopied] = useState(false);
  const [videoPlaybackError, setVideoPlaybackError] = useState(false);
  const [activeMedia, setActiveMedia] = useState(0);
  const videoRef = useRef(null);

  useEffect(() => {
    setVideoPlaybackError(false);
    setActiveMedia(0);
  }, [project?.id, project?.videoUrl]);

  // Synchronize Modal Keyboard and Scroll Lock
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  // Dynamically Update Document Title & Open Graph Meta Tags for Deep Link Previews
  useEffect(() => {
    if (!project) return;
    const prevTitle = document.title;
    document.title = `${project.title} | Abdul Sami`;

    const setMeta = (property, content) => {
      let el = document.querySelector(`meta[property="${property}"]`) || document.querySelector(`meta[name="${property}"]`);
      if (el) {
        if (!el.hasAttribute('data-prev')) {
          el.setAttribute('data-prev', el.getAttribute('content') || '');
        }
        el.setAttribute('content', content);
      }
    };

    const domain = window.location.origin;
    const projectUrl = `${domain}/projects/${encodeURIComponent(project.id)}`;
    const projectImage = project.image 
      ? (project.image.startsWith('http') ? project.image : `${domain}${project.image}`) 
      : `${domain}/images/og-preview.png`;

    setMeta('og:title', `${project.title} | Abdul Sami`);
    setMeta('twitter:title', `${project.title} | Abdul Sami`);
    setMeta('og:description', project.summary || '');
    setMeta('twitter:description', project.summary || '');
    setMeta('og:image', projectImage);
    setMeta('og:image:secure_url', projectImage);
    setMeta('twitter:image', projectImage);
    setMeta('og:url', projectUrl);
    setMeta('twitter:url', projectUrl);

    return () => {
      document.title = prevTitle;
      const revertMeta = (property) => {
        let el = document.querySelector(`meta[property="${property}"]`) || document.querySelector(`meta[name="${property}"]`);
        if (el && el.hasAttribute('data-prev')) {
          el.setAttribute('content', el.getAttribute('data-prev') || '');
          el.removeAttribute('data-prev');
        }
      };
      revertMeta('og:title');
      revertMeta('twitter:title');
      revertMeta('og:description');
      revertMeta('twitter:description');
      revertMeta('og:image');
      revertMeta('og:image:secure_url');
      revertMeta('twitter:image');
      revertMeta('og:url');
      revertMeta('twitter:url');
    };
  }, [project]);

  if (!project) return null;

  const isExternalUrl = (value) => {
    try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
  };
  const githubUrl = isExternalUrl(project.github) && new URL(project.github).hostname === 'github.com' && new URL(project.github).pathname.split('/').filter(Boolean).length >= 2 ? project.github : '';

  const highlightsList = Array.isArray(project.highlights)
    ? project.highlights
    : typeof project.highlights === 'string'
    ? project.highlights.split('\n').map((s) => s.trim()).filter(Boolean)
    : [];

  const techList = Array.isArray(project.tech)
    ? project.tech
    : typeof project.tech === 'string'
    ? project.tech.split(',').map((s) => s.trim()).filter(Boolean)
    : [];

  const cat = (project.category || 'web').toLowerCase().trim();
  const isCloud = cat === 'cloud' || cat === 'tools';
  const isAi = cat === 'ai';
  const isWeb = cat === 'web';
  const hasCloudinaryVideo = (() => {
    try {
      const url = new URL(project.videoUrl || '');
      return url.protocol === 'https:' && url.hostname === 'res.cloudinary.com';
    } catch {
      return false;
    }
  })();
  const galleryImages = Array.isArray(project.galleryImages) ? project.galleryImages.filter((item) => item && typeof item.url === 'string' && item.url.startsWith('https://')) : [];
  const mediaItems = [
    ...(hasCloudinaryVideo ? [{ type: 'video', url: project.videoUrl, caption: 'Project video' }] : []),
    ...(project.image ? [{ type: 'image', url: project.image, caption: 'Cover image' }] : []),
    ...galleryImages.map((item) => ({ type: 'image', url: item.url, caption: item.caption || 'Project screenshot' })),
  ];
  const currentMedia = mediaItems[Math.min(activeMedia, Math.max(0, mediaItems.length - 1))];
  const architecture = Array.isArray(project.architecture) ? project.architecture.filter(Boolean) : [];

  const shareOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://abdulsami.tech';
  const shareUrl = `${shareOrigin}/share.php?project=${encodeURIComponent(project.id)}`;
  const shareText = `Check out "${project.title}" by Abdul Sami (Full-Stack & AI Specialist): ${shareUrl}`;

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }).catch(() => {});
    }
  };

  const handleWhatsAppShare = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
  };

  const handleTwitterShare = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
  };

  const handleLinkedInShare = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, '_blank', 'noopener,noreferrer');
  };

  const modalContent = (
    <div
      className="fixed inset-0 flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in"
      style={{
        zIndex: 99999,
        background: 'rgba(4, 7, 14, 0.88)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#090e1a] border border-white/20 rounded-2xl sm:rounded-3xl shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_35px_rgba(0,242,254,0.15)] overflow-hidden my-auto animate-modal-zoom flex flex-col"
        style={{
          maxHeight: 'min(90vh, 780px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Top-Right Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="min-w-[40px] min-h-[40px] w-10 h-10 rounded-full bg-slate-950/80 border border-white/20 text-white hover:bg-slate-900 hover:text-[var(--cyan-accent)] hover:rotate-90 hover:scale-110 active:scale-95 flex items-center justify-center transition-all duration-300 cursor-pointer shadow-xl backdrop-blur-md"
          style={{ position: 'absolute', top: '14px', right: '14px', zIndex: 40 }}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        {/* Banner Cover Image */}
        <div className="relative w-full h-44 sm:h-56 bg-slate-950 overflow-hidden flex-shrink-0">
          <img
            src={project.image || (isAi ? '/images/project_network.webp' : '/images/project_gristmill.webp')}
            alt={project.title}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = isAi ? '/images/project_network.webp' : '/images/project_gristmill.webp';
            }}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090e1a] via-[#090e1a]/30 to-black/60 pointer-events-none" />

          {/* Category & Status Badges */}
          <div className="absolute bottom-3.5 left-4 sm:left-6 z-10 flex items-center gap-2 flex-wrap">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-md border ${
                isCloud
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
                  : isAi
                  ? 'bg-purple-500/20 text-purple-200 border-purple-400/40'
                  : isWeb
                  ? 'bg-emerald-400/20 text-emerald-300 border-emerald-400/40'
                  : 'bg-[var(--accent-subtle)] text-[var(--accent-secondary)] border-[var(--accent-border)]'
              }`}
            >
              {project.categoryBadge || getProjectCategoryLabel(project.category, project.categoryLabel)}
            </span>

            {Boolean(project.isInProgress) && (
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/25 text-amber-300 border border-amber-400/50 backdrop-blur-md shadow-md animate-pulse">
                🚧 In Progress
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 custom-scrollbar">
          <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-white mb-1">
            {project.title}
          </h2>
          <div className="text-xs sm:text-sm font-semibold text-[var(--accent-primary)] mb-3.5 font-code">
            {project.subtitle}
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
            {project.summary}
          </p>

          {mediaItems.length > 0 && (
            <section className="mb-6" aria-label="Project media gallery">
              <div className="overflow-hidden rounded-xl sm:rounded-2xl border border-[var(--accent-border)] bg-[#06080e] shadow-lg">
                <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-white/10">
                  <span className="text-xs font-semibold text-slate-300">Project preview</span>
                  {currentMedia?.type === 'video' && !videoPlaybackError && (
                    <label className="text-[11px] text-slate-400 flex items-center gap-1.5">Speed
                      <select aria-label="Video playback speed" defaultValue="1" onChange={(e) => { if (videoRef.current) videoRef.current.playbackRate = Number(e.target.value); }} className="rounded-md border border-white/15 bg-slate-900 px-1.5 py-1 text-slate-200">
                        <option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option>
                      </select>
                    </label>
                  )}
                </div>
                {currentMedia?.type === 'video' ? videoPlaybackError ? (
                  <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
                    <p className="m-0 text-sm text-slate-300">This video could not be played in the embedded player.</p>
                    <a href={currentMedia.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-4 py-2 text-sm font-semibold text-[var(--accent-secondary)] hover:bg-[var(--accent-primary)] hover:text-slate-950">
                      Open video directly
                    </a>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    controls
                    playsInline
                    preload="none"
                    poster={project.image || undefined}
                    src={currentMedia.url}
                    aria-label={`${project.title} project video`}
                    onError={() => setVideoPlaybackError(true)}
                    className="block w-full aspect-video bg-black object-contain"
                    style={{ maxHeight: 'min(48vh, 420px)', accentColor: 'var(--accent-primary)' }}
                  >
                    {project.videoCaptionsUrl && <track kind="captions" src={project.videoCaptionsUrl} srcLang="en" label="English captions" default />}
                    Your browser does not support embedded video.
                  </video>
                ) : <img src={currentMedia?.url} alt={currentMedia?.caption || project.title} loading="lazy" decoding="async" onError={(e) => { e.currentTarget.alt = 'Project image could not be loaded'; e.currentTarget.classList.add('hidden'); }} className="block w-full max-h-[min(48vh,420px)] aspect-video bg-black object-contain" />}
                <div className="px-3 py-2 text-xs text-slate-400">{currentMedia?.caption}</div>
              </div>
              {mediaItems.length > 1 && <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Choose project media">
                {mediaItems.map((item, index) => <button key={`${item.type}-${item.url}`} type="button" role="tab" aria-selected={index === activeMedia} aria-label={`Show ${item.caption}`} onClick={() => { setActiveMedia(index); setVideoPlaybackError(false); }} className={`relative h-14 w-20 sm:h-16 sm:w-24 shrink-0 overflow-hidden rounded-lg border ${index === activeMedia ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]' : 'border-white/15 opacity-75 hover:opacity-100'}`}>
                  {item.type === 'image' ? <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center bg-slate-900 text-xs text-slate-200">▶ Video</span>}
                </button>)}
              </div>}
            </section>
          )}

          {(project.role || project.challenge || project.outcome) && <section className="mb-5 grid gap-2 sm:grid-cols-3">
            {project.role && <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3"><h4 className="mb-1 text-xs font-bold text-[var(--accent-primary)]">My contribution</h4><p className="m-0 text-xs leading-relaxed text-slate-300">{project.role}</p></article>}
            {project.challenge && <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3"><h4 className="mb-1 text-xs font-bold text-[var(--accent-primary)]">Challenge</h4><p className="m-0 text-xs leading-relaxed text-slate-300">{project.challenge}</p></article>}
            {project.outcome && <article className="rounded-xl border border-white/10 bg-white/[0.03] p-3"><h4 className="mb-1 text-xs font-bold text-[var(--accent-primary)]">Outcome</h4><p className="m-0 text-xs leading-relaxed text-slate-300">{project.outcome}</p></article>}
          </section>}

          {architecture.length > 0 && <section className="mb-5 rounded-xl border border-white/10 bg-white/[0.025] p-3 sm:p-4">
            <h4 className="mb-3 text-xs sm:text-sm font-bold text-white font-heading">System architecture</h4>
            <ol className="m-0 flex list-none flex-col items-stretch gap-2 p-0 sm:flex-row sm:items-center">
              {architecture.map((layer, index) => <React.Fragment key={`${layer}-${index}`}>
                <li className="flex min-h-11 flex-1 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-3 py-2 text-center text-xs font-semibold text-slate-100">{layer}</li>
                {index < architecture.length - 1 && <span aria-hidden="true" className="self-center rotate-90 text-[var(--accent-primary)] sm:rotate-0">→</span>}
              </React.Fragment>)}
            </ol>
          </section>}

          {/* Key Deliverables & Architecture */}
          {highlightsList.length > 0 && (
            <div className="mb-5">
              <h4 className="text-xs sm:text-sm font-bold text-white mb-2.5 font-heading">
                Architecture &amp; Key Technical Deliverables
              </h4>
              <div className="flex flex-col gap-2">
                {highlightsList.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 group">
                    <CheckCircle2
                      size={15}
                      className="text-[var(--accent-primary)] flex-shrink-0 mt-0.5 transition-transform duration-200 group-hover:scale-115"
                    />
                    <span className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tech Stack Pills */}
          {techList.length > 0 && (
            <div className="mb-5">
              <h4 className="text-xs sm:text-sm font-bold text-white mb-2.5 font-heading">
                Technologies &amp; Tools Applied
              </h4>
              <div className="flex flex-wrap gap-2">
                {techList.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-code bg-white/5 border border-white/10 text-slate-200 transition-colors hover:border-[var(--accent-border)] hover:text-white"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Social Media Dynamic Sharing Bar */}
          <div className="mb-5 p-3 sm:p-4 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-heading text-slate-300">
              <Share2 size={15} className="text-[var(--accent-primary)]" />
              <span className="font-semibold text-white">Share Project:</span>
            </div>
            
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
              {/* WhatsApp Share */}
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 transition-all duration-200 cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Share on WhatsApp with Dynamic Card"
              >
                <span>WhatsApp</span>
              </button>

              {/* Twitter/X Share */}
              <button
                type="button"
                onClick={handleTwitterShare}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25 transition-all duration-200 cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Share on Twitter / X"
              >
                <span>X / Twitter</span>
              </button>

              {/* LinkedIn Share */}
              <button
                type="button"
                onClick={handleLinkedInShare}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-blue-500/15 border border-blue-500/30 text-blue-300 hover:bg-blue-500/25 transition-all duration-200 cursor-pointer flex items-center gap-1.5 active:scale-95"
                title="Share on LinkedIn"
              >
                <span>LinkedIn</span>
              </button>

              {/* Copy Direct Link */}
              <button
                type="button"
                onClick={handleCopyLink}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200 cursor-pointer flex items-center gap-1.5 active:scale-95 ${
                  copied
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
                title="Copy Project Link"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* Action Links Footer */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-4 border-t border-white/10">
            {githubUrl && <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold font-heading text-slate-200 bg-white/5 border border-white/10 hover:border-white/30 hover:text-white hover:bg-white/10 transition-all duration-200 hover:scale-[1.01] active:scale-95"
            >
              <Github size={15} /> View Source Code
            </a>}

            <ProjectDemoActions project={project} />

            <button
              type="button"
              onClick={onClose}
              className="sm:w-auto min-h-[42px] inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold font-heading text-slate-400 bg-transparent border border-white/10 hover:text-white hover:bg-white/5 transition-all duration-200 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
