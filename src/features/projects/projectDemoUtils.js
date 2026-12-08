export const DEMO_TYPES = Object.freeze({
  LIVE: 'live',
  DOWNLOADABLE: 'downloadable',
  NONE: 'none',
});

export function isValidDemoUrl(value) {
  try {
    const url = new URL(String(value || '').trim());
    return url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isLiveDemoUrl(value) {
  if (!isValidDemoUrl(value)) return false;
  return new URL(value).hostname.toLowerCase() !== 'github.com';
}

export function getProjectDemoType(project = {}) {
  if (Object.values(DEMO_TYPES).includes(project.demoType)) return project.demoType;
  const legacyUrl = project.demoUrl || project.demo || '';
  return project.showDemo !== false && project.showDemo !== 0 && project.showDemo !== '0' && isLiveDemoUrl(legacyUrl)
    ? DEMO_TYPES.LIVE
    : DEMO_TYPES.NONE;
}

export function getDefaultDownloadLabel(platform = '', fileFormat = '') {
  if (platform === 'Windows' && fileFormat.toLowerCase() === '.exe') return 'Download for Windows (.exe)';
  if (platform && platform !== 'Other' && fileFormat && fileFormat !== 'Other') return `Download for ${platform} (${fileFormat})`;
  if (platform && platform !== 'Other') return `Download for ${platform}`;
  return 'Download Demo';
}

export function getProjectSlug(project = {}) {
  const base = String(project.title || 'project')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'project';
  return `${base}-${project.id ?? 'new'}`;
}

export function hasInstallationGuide(guide) {
  if (!guide || typeof guide !== 'object') return false;
  return Boolean(
    String(guide.introduction || '').trim() ||
    String(guide.notes || '').trim() ||
    (Array.isArray(guide.steps) && guide.steps.some((step) => String(step).trim())) ||
    (Array.isArray(guide.requirements) && guide.requirements.some((item) => String(item).trim())) ||
    (Array.isArray(guide.screenshots) && guide.screenshots.some((item) => item?.url))
  );
}

export function validateDemoConfiguration(project = {}) {
  const demoType = getProjectDemoType(project);
  if (demoType === DEMO_TYPES.LIVE || demoType === DEMO_TYPES.DOWNLOADABLE) {
    if (!(demoType === DEMO_TYPES.LIVE ? isLiveDemoUrl(project.demoUrl || project.demo) : isValidDemoUrl(project.demoUrl || project.demo))) {
      return demoType === DEMO_TYPES.DOWNLOADABLE
        ? 'Enter a valid HTTPS download URL before saving.'
        : 'Enter a valid HTTPS live demo URL before saving.';
    }
  }
  if (demoType === DEMO_TYPES.DOWNLOADABLE) {
    if (!['Windows', 'macOS', 'Linux', 'Android', 'Other'].includes(project.demoPlatform)) return 'Choose an application platform.';
    if (!String(project.demoFileFormat || '').trim()) return 'Choose or enter a file format.';
  }
  return '';
}
