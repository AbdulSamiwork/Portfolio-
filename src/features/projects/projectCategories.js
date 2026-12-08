export const CUSTOM_PROJECT_CATEGORY = '__custom__';

export const PROJECT_CATEGORY_PRESETS = [
  { id: 'web', label: 'Full-Stack Web' },
  { id: 'ai', label: 'AI / ML System' },
  { id: 'cloud', label: 'Cloud / DevOps' },
];

export function getProjectCategoryLabel(category, categoryLabel = '') {
  const savedLabel = String(categoryLabel || '').trim();
  if (savedLabel) return savedLabel;

  const id = String(category || '').trim();
  const preset = PROJECT_CATEGORY_PRESETS.find((item) => item.id === id);
  if (preset) return preset.label;

  return id;
}

export function getProjectCategories(projects = []) {
  const categories = new Map(PROJECT_CATEGORY_PRESETS.map((item) => [item.id, item.label]));

  projects.forEach((project) => {
    const id = String(project?.category || '').trim();
    if (!id || id === CUSTOM_PROJECT_CATEGORY) return;
    if (!categories.has(id)) {
      categories.set(id, getProjectCategoryLabel(id, project.categoryLabel));
    }
  });

  return Array.from(categories, ([id, label]) => ({ id, label }));
}
