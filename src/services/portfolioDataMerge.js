import { defaultPortfolioData } from '../data/defaultPortfolioData.js';

export function mergePortfolioData(apiData) {
  if (!apiData) return defaultPortfolioData;

  const has = (key) => Object.prototype.hasOwnProperty.call(apiData, key);
  const resolvedResume = apiData.resumeUrl ?? apiData.hero?.resumeUrl ?? defaultPortfolioData.resumeUrl;

  const mergedSkills = has('skills') && Array.isArray(apiData.skills) ? apiData.skills : defaultPortfolioData.skills;

  const mergedProjects = has('projects') && Array.isArray(apiData.projects)
    ? apiData.projects.map((p) => ({
        ...p,
        showDemo: (p.showDemo !== false && p.showDemo !== 0 && p.showDemo !== '0'),
        isInProgress: Boolean(p.isInProgress && p.isInProgress !== '0' && p.isInProgress !== 0),
        demoUrl: p.demoUrl || p.demo || '',
        demo: p.demoUrl || p.demo || '',
      }))
    : defaultPortfolioData.projects;

  const mergedExperiences = has('experiences') && Array.isArray(apiData.experiences) ? apiData.experiences : defaultPortfolioData.experiences;

  const mergedEducation = has('education') && Array.isArray(apiData.education) ? apiData.education : defaultPortfolioData.education;

  const mergedTestimonials = has('testimonials') && Array.isArray(apiData.testimonials) ? apiData.testimonials : defaultPortfolioData.testimonials;

  return {
    ...defaultPortfolioData,
    ...apiData,
    hero: {
      ...(defaultPortfolioData.hero || {}),
      ...(apiData.hero || {}),
      resumeUrl: resolvedResume,
    },
    about: {
      ...(defaultPortfolioData.about || {}),
      ...(apiData.about || {}),
      stats: {
        ...(defaultPortfolioData.about?.stats || {}),
        ...(apiData.about?.stats || {}),
      },
      highlights: (Array.isArray(apiData.about?.highlights))
        ? apiData.about.highlights
        : defaultPortfolioData.about?.highlights,
    },
    skills: mergedSkills,
    projects: mergedProjects,
    experiences: mergedExperiences,
    education: mergedEducation,
    testimonials: mergedTestimonials,
    resumeUrl: resolvedResume,
  };
}
