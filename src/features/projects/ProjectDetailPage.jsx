import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Copy, ExternalLink, Github, Share2 } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext.jsx';
import ProjectDemoActions from './ProjectDemoActions.jsx';
import ProjectMediaPlayer from './ProjectMediaPlayer.jsx';
import { getProjectCategoryLabel } from './projectCategories.js';

const slugify = (value) => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function ProjectDetailPage({ routeSlug }) {
  const { portfolioData } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const project = useMemo(() => (portfolioData?.projects || []).find((item) =>
    String(item.id).toLowerCase() === String(routeSlug).toLowerCase() || slugify(item.title) === String(routeSlug).toLowerCase()
  ), [portfolioData?.projects, routeSlug]);

  useEffect(() => {
    if (!project) return;
    window.scrollTo(0, 0);
    const previousTitle = document.title;
    document.title = `${project.title} | Abdul Sami`;
    const updateMeta = (selector, content) => {
      const element = document.querySelector(selector);
      if (element) {
        element.dataset.projectPreviousContent ??= element.content || '';
        element.content = content;
      }
    };
    const projectUrl = `${window.location.origin}/projects/${encodeURIComponent(project.id)}`;
    const image = project.image ? (project.image.startsWith('http') ? project.image : `${window.location.origin}${project.image.startsWith('/') ? '' : '/'}${project.image}`) : `${window.location.origin}/images/og-preview.png`;
    updateMeta('meta[property="og:title"]', `${project.title} | Abdul Sami`);
    updateMeta('meta[name="twitter:title"]', `${project.title} | Abdul Sami`);
    updateMeta('meta[property="og:description"]', project.summary || '');
    updateMeta('meta[name="twitter:description"]', project.summary || '');
    updateMeta('meta[property="og:image"]', image);
    updateMeta('meta[name="twitter:image"]', image);
    updateMeta('meta[property="og:url"]', projectUrl);
    updateMeta('meta[name="twitter:url"]', projectUrl);
    return () => {
      document.title = previousTitle;
      document.querySelectorAll('[data-project-previous-content]').forEach((element) => {
        element.content = element.dataset.projectPreviousContent || '';
        delete element.dataset.projectPreviousContent;
      });
    };
  }, [project]);

  if (!project) return <main className="grid min-h-screen place-items-center bg-[#06080e] px-5 text-center text-slate-100"><div><p className="text-sm text-slate-400">Project not found.</p><a href="/#projects" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 px-4 text-sm hover:bg-white/5"><ArrowLeft size={16} /> Back to portfolio</a></div></main>;

  const highlights = Array.isArray(project.highlights) ? project.highlights : String(project.highlights || '').split('\n').filter(Boolean);
  const tech = Array.isArray(project.tech) ? project.tech : String(project.tech || '').split(',').map((item) => item.trim()).filter(Boolean);
  const architecture = Array.isArray(project.architecture) ? project.architecture.filter(Boolean) : [];
  const storyCount = [project.role, project.challenge, project.outcome].filter(Boolean).length;
  const shareUrl = `${window.location.origin}/share.php?project=${encodeURIComponent(project.id)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  };

  const githubUrl = (() => {
    try {
      const url = new URL(project.github || '');
      return url.protocol === 'https:' && url.hostname === 'github.com' ? project.github : '';
    } catch { return ''; }
  })();

  return (
    <main className="min-h-screen bg-[#06080e] pb-6 text-slate-100">
      <div className="fixed inset-0 -z-0 overflow-hidden pointer-events-none"><div className="absolute inset-0 bg-grid-mesh opacity-40" /><div className="aurora-orb aurora-orb-primary -left-32 -top-40 h-96 w-96 opacity-10" /></div>
      <div className="relative z-10 mx-auto w-full max-w-screen-2xl px-4 py-4 sm:px-6 sm:py-7 lg:px-10">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 sm:mb-9">
          <a href="/#projects" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-300 transition hover:bg-white/5 hover:text-white"><ArrowLeft size={17} /> All projects</a>
          <a href="/" className="text-sm font-bold tracking-wide text-white">Abdul Sami <span className="text-[var(--accent-primary)]">/ Projects</span></a>
        </header>

        <div className="mb-8 max-w-5xl sm:mb-10">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-subtle)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--accent-secondary)]">{project.categoryBadge || getProjectCategoryLabel(project.category, project.categoryLabel)}</span>
            {Boolean(project.isInProgress) && <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold text-amber-200">In progress</span>}
          </div>
          <h1 className="m-0 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">{project.title}</h1>
          {project.subtitle && <p className="mb-0 mt-2 text-base font-medium text-[var(--accent-primary)] sm:text-lg">{project.subtitle}</p>}
          {project.summary && <p className="mb-0 mt-4 max-w-4xl text-sm leading-7 text-slate-300 sm:text-base">{project.summary}</p>}
        </div>

        <div className="grid items-start gap-5 sm:gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.8fr)] lg:gap-8 xl:gap-10">
          <div className="min-w-0 space-y-5 lg:space-y-6">
            <ProjectMediaPlayer project={project} />

            {(project.role || project.challenge || project.outcome) && <section aria-labelledby="project-story-heading" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <h2 id="project-story-heading" className="sr-only">Project story</h2>
              {project.role && <article className={`rounded-2xl border border-white/10 bg-[#0b1019] p-4 ${storyCount === 1 ? 'sm:col-span-2 xl:col-span-3' : ''}`}><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">My contribution</h3><p className="m-0 text-sm leading-6 text-slate-300">{project.role}</p></article>}
              {project.challenge && <article className={`rounded-2xl border border-white/10 bg-[#0b1019] p-4 ${storyCount === 1 ? 'sm:col-span-2 xl:col-span-3' : ''}`}><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">Challenge</h3><p className="m-0 text-sm leading-6 text-slate-300">{project.challenge}</p></article>}
              {project.outcome && <article className={`rounded-2xl border border-white/10 bg-[#0b1019] p-4 ${storyCount === 1 ? 'sm:col-span-2 xl:col-span-3' : ''}`}><h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">Outcome</h3><p className="m-0 text-sm leading-6 text-slate-300">{project.outcome}</p></article>}
            </section>}

            {highlights.length > 0 && <section className="rounded-2xl border border-white/10 bg-[#0b1019] p-5 sm:p-6">
              <h2 className="mb-4 text-lg font-bold text-white">Engineering highlights</h2>
              <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                {highlights.map((item, index) => <li key={`${item}-${index}`} className="flex gap-3 text-sm leading-6 text-slate-300"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]" />{item}</li>)}
              </ul>
            </section>}
          </div>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-6 lg:space-y-5">
            {architecture.length > 0 && <section className="rounded-2xl border border-white/10 bg-[#0b1019] p-4 sm:p-5">
              <h2 className="mb-4 text-base font-bold text-white">System architecture</h2>
              <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
                {architecture.map((layer, index) => <li key={`${layer}-${index}`} className="flex items-center gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[11px] font-bold text-[var(--accent-secondary)]">{index + 1}</span>
                  <span className="min-h-10 flex-1 rounded-lg border border-white/10 bg-white/[0.025] px-3 py-2 text-sm text-slate-200">{layer}</span>
                </li>)}
              </ol>
            </section>}

            {tech.length > 0 && <section className="rounded-2xl border border-white/10 bg-[#0b1019] p-4 sm:p-5">
              <h2 className="mb-3 text-base font-bold text-white">Technology stack</h2>
              <div className="flex flex-wrap gap-2">{tech.map((item, index) => <span key={`${item}-${index}`} className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-slate-300">{item}</span>)}</div>
            </section>}

            <section className="rounded-2xl border border-white/10 bg-[#0b1019] p-4 sm:p-5">
              <h2 className="mb-3 text-base font-bold text-white">Project links</h2>
              <div className="flex flex-col gap-2">
                {githubUrl && <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold text-slate-200 transition hover:bg-white/[0.08]"><Github size={16} /> Source code <ExternalLink size={14} /></a>}
                <ProjectDemoActions project={project} />
              </div>
              <div className="mt-4 border-t border-white/10 pt-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400"><Share2 size={14} /> Share this case study</div>
                <div className="flex gap-2">
                  <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`${project.title} — ${shareUrl}`)}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 flex-1 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] px-2 text-xs text-slate-300 hover:bg-white/[0.08]">WhatsApp</a>
                  <button type="button" onClick={copyLink} className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2 text-xs text-slate-300 hover:bg-white/[0.08]">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : 'Copy link'}</button>
                </div>
              </div>
            </section>
          </aside>
        </div>

        <footer className="mt-6 border-t border-white/10 pt-3 text-center text-[11px] text-slate-500">Abdul Sami · Project case study</footer>
      </div>
    </main>
  );
}
