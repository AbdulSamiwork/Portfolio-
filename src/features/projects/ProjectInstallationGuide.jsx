import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, ExternalLink } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { fetchPublicPortfolio } from '../../services/apiClient';
import { getProjectSlug, hasInstallationGuide, isValidDemoUrl } from './projectDemoUtils.js';

export default function ProjectInstallationGuide({ routeSlug }) {
  const { portfolioData } = usePortfolio();
  const [apiProject, setApiProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublicPortfolio()
      .then((data) => {
        if (!active) return;
        const match = (data?.projects || []).find((item) => getProjectSlug(item) === routeSlug);
        setApiProject(match || null);
      })
      .catch(() => {
        if (active) setApiProject(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [routeSlug]);

  const project = (portfolioData?.projects || []).find((item) => getProjectSlug(item) === routeSlug) || apiProject;
  if (loading && !project) {
    return <main className="min-h-screen bg-[#06080e] px-4 py-20 text-center text-slate-300">Loading installation guide…</main>;
  }
  if (!project || !hasInstallationGuide(project.installationGuide)) {
    return (
      <main className="min-h-screen bg-[#06080e] px-4 py-20 text-slate-200">
        <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <h1 className="text-2xl font-bold text-white">Installation guide unavailable</h1>
          <p className="mt-3 text-slate-300">This project does not have a published installation guide.</p>
          <a href="/" className="mt-6 inline-flex items-center gap-2 text-[var(--accent-primary)]"><ArrowLeft size={16} /> Back to portfolio</a>
        </div>
      </main>
    );
  }

  const guide = project.installationGuide;
  const steps = Array.isArray(guide.steps) ? guide.steps : [];
  const requirements = Array.isArray(guide.requirements) ? guide.requirements : [];
  const screenshots = Array.isArray(guide.screenshots) ? guide.screenshots.filter((shot) => shot && isValidDemoUrl(shot.url)) : [];
  const downloadUrl = project.demoType === 'downloadable' && isValidDemoUrl(project.demoUrl || project.demo) ? (project.demoUrl || project.demo) : '';

  return (
    <main className="min-h-screen bg-[#06080e] px-4 py-10 sm:px-6 sm:py-16 text-slate-200">
      <article className="mx-auto max-w-3xl">
        <a href="/" className="inline-flex items-center gap-2 text-sm text-[var(--accent-primary)]"><ArrowLeft size={16} /> Back to portfolio</a>
        <header className="mt-8 border-b border-white/10 pb-6">
          <p className="text-xs uppercase tracking-widest text-[var(--accent-primary)]">Installation guide</p>
          <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">{guide.title || `Install ${project.title}`}</h1>
          <p className="mt-3 text-lg text-slate-300">{project.title}</p>
          {guide.introduction && <p className="mt-5 leading-relaxed text-slate-300">{guide.introduction}</p>}
        </header>

        {requirements.length > 0 && <section className="mt-8">
          <h2 className="text-xl font-semibold text-white">Requirements</h2>
          <ul className="mt-3 space-y-2">{requirements.map((item, index) => <li key={`${index}-${item}`} className="flex gap-2 text-slate-300"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />{item}</li>)}</ul>
        </section>}

        {steps.length > 0 && <section className="mt-8">
          <h2 className="text-xl font-semibold text-white">Installation steps</h2>
          <ol className="mt-3 space-y-3">{steps.map((step, index) => <li key={`${index}-${step}`} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--accent-subtle)] text-sm font-bold text-[var(--accent-primary)]">{index + 1}</span><span className="pt-0.5 leading-relaxed">{step}</span></li>)}</ol>
        </section>}

        {screenshots.length > 0 && <section className="mt-8">
          <h2 className="text-xl font-semibold text-white">Screenshots</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">{screenshots.map((shot, index) => <figure key={`${shot.url}-${index}`} className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"><img src={shot.url} alt={shot.caption || `${project.title} installation step ${index + 1}`} width="960" height="540" loading="lazy" decoding="async" className="aspect-video w-full object-cover" /><figcaption className="p-3 text-sm text-slate-300">{shot.caption || `Step ${index + 1}`}</figcaption></figure>)}</div>
        </section>}

        {guide.notes && <section className="mt-8 rounded-xl border border-amber-300/20 bg-amber-300/5 p-4"><h2 className="font-semibold text-amber-200">Additional notes</h2><p className="mt-2 whitespace-pre-wrap leading-relaxed text-slate-300">{guide.notes}</p></section>}

        {downloadUrl && <a href={downloadUrl} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] px-5 py-3 font-semibold text-slate-950"><Download size={17} />Download {project.title}<ExternalLink size={14} /></a>}
      </article>
    </main>
  );
}
