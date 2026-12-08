import { API_BASE_URL, authFetch } from '../../services/apiClient';

export function useContentActions(portfolioData, setPortfolioData, authToken) {
  const save = async (url, method, body) => {
    const response = await authFetch(url, method, body, authToken);
    return response?.status === 'success' ? response : null;
  };

  const updateHero = async (heroFields) => {
    const payload = { ...portfolioData.hero, ...heroFields, resumeUrl: heroFields.resumeUrl || portfolioData.resumeUrl };
    const res = await save(`${API_BASE_URL}/endpoints/hero.php`, 'PUT', payload);
    if (!res?.data) return false;
    setPortfolioData((prev) => ({ ...prev, hero: { ...prev.hero, ...res.data }, resumeUrl: res.data.resumeUrl || prev.resumeUrl }));
    return true;
  };

  const updateAbout = async (aboutFields) => {
    const updated = {
      ...portfolioData.about, ...aboutFields,
      sectionTitle: aboutFields.sectionTitle ?? aboutFields.title ?? portfolioData.about?.sectionTitle ?? portfolioData.about?.title ?? '',
      title: aboutFields.title ?? aboutFields.sectionTitle ?? portfolioData.about?.title ?? portfolioData.about?.sectionTitle ?? '',
      sectionSubtitle: aboutFields.sectionSubtitle ?? aboutFields.subtitle ?? portfolioData.about?.sectionSubtitle ?? portfolioData.about?.subtitle ?? '',
      subtitle: aboutFields.subtitle ?? aboutFields.sectionSubtitle ?? portfolioData.about?.subtitle ?? portfolioData.about?.sectionSubtitle ?? '',
    };
    if (!await save(`${API_BASE_URL}/endpoints/about.php`, 'PUT', updated)) return false;
    setPortfolioData((prev) => ({ ...prev, about: updated }));
    return true;
  };

  const addSkill = async (input) => {
    const item = { ...input, category: input.category || 'web', desc: input.desc || input.description || '', description: input.desc || input.description || '' };
    const res = await save(`${API_BASE_URL}/endpoints/skills.php`, 'POST', item);
    if (!res?.data) return false;
    setPortfolioData((prev) => ({ ...prev, skills: [...(prev.skills || []), { ...item, id: res.data.id }] }));
    return true;
  };
  const updateSkill = async (id, input) => {
    const item = { ...input, category: input.category || 'web', desc: input.desc || input.description || '', description: input.desc || input.description || '' };
    if (!await save(`${API_BASE_URL}/endpoints/skills.php?id=${encodeURIComponent(id)}`, 'PUT', item)) return false;
    setPortfolioData((prev) => ({ ...prev, skills: (prev.skills || []).map((s) => String(s.id) === String(id) ? { ...s, ...item } : s) }));
    return true;
  };
  const deleteSkill = async (id) => {
    if (!await save(`${API_BASE_URL}/endpoints/skills.php?id=${encodeURIComponent(id)}`, 'DELETE')) return false;
    setPortfolioData((prev) => ({ ...prev, skills: (prev.skills || []).filter((s) => String(s.id) !== String(id)) }));
    return true;
  };

  const normalizeExperience = (exp) => ({
    ...exp, category: exp.category || 'web',
    achievements: Array.isArray(exp.achievements) ? exp.achievements : String(exp.achievements || '').split('\n').map((x) => x.trim()).filter(Boolean),
    skills: Array.isArray(exp.skills) ? exp.skills : String(exp.skills || '').split(',').map((x) => x.trim()).filter(Boolean),
  });
  const addExperience = async (input) => {
    const item = normalizeExperience(input);
    const res = await save(`${API_BASE_URL}/endpoints/experiences.php`, 'POST', item);
    if (!res?.data) return false;
    setPortfolioData((prev) => ({ ...prev, experiences: [...(prev.experiences || []), { ...item, id: res.data.id }] }));
    return true;
  };
  const updateExperience = async (id, input) => {
    const item = normalizeExperience(input);
    if (!await save(`${API_BASE_URL}/endpoints/experiences.php?id=${encodeURIComponent(id)}`, 'PUT', item)) return false;
    setPortfolioData((prev) => ({ ...prev, experiences: (prev.experiences || []).map((e) => String(e.id) === String(id) ? { ...e, ...item } : e) }));
    return true;
  };
  const deleteExperience = async (id) => {
    if (!await save(`${API_BASE_URL}/endpoints/experiences.php?id=${encodeURIComponent(id)}`, 'DELETE')) return false;
    setPortfolioData((prev) => ({ ...prev, experiences: (prev.experiences || []).filter((e) => String(e.id) !== String(id)) }));
    return true;
  };

  const addEducation = async (input) => {
    const res = await save(`${API_BASE_URL}/endpoints/certifications.php`, 'POST', input);
    if (!res?.data) return false;
    setPortfolioData((prev) => ({ ...prev, education: [...(prev.education || []), { ...input, id: res.data.id }] }));
    return true;
  };
  const updateEducation = async (id, input) => {
    if (!await save(`${API_BASE_URL}/endpoints/certifications.php?id=${encodeURIComponent(id)}`, 'PUT', input)) return false;
    setPortfolioData((prev) => ({ ...prev, education: (prev.education || []).map((e) => String(e.id) === String(id) ? { ...e, ...input } : e) }));
    return true;
  };
  const deleteEducation = async (id) => {
    if (!await save(`${API_BASE_URL}/endpoints/certifications.php?id=${encodeURIComponent(id)}`, 'DELETE')) return false;
    setPortfolioData((prev) => ({ ...prev, education: (prev.education || []).filter((e) => String(e.id) !== String(id)) }));
    return true;
  };

  return { updateHero, updateAbout, addSkill, updateSkill, deleteSkill, addExperience, updateExperience, deleteExperience, addEducation, updateEducation, deleteEducation };
}
