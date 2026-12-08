import { API_BASE_URL, authFetch } from '../../services/apiClient';

export function useEngagementActions(portfolioData, setPortfolioData, authToken) {
  const addProject = async (newProject) => {
    const item = {
      ...newProject,
      showDemo: (newProject.showDemo !== false && newProject.showDemo !== 0 && newProject.showDemo !== '0'),
      isInProgress: Boolean(newProject.isInProgress && newProject.isInProgress !== '0' && newProject.isInProgress !== 0),
      demoUrl: newProject.demoUrl || newProject.demo || '',
      demo: newProject.demoUrl || newProject.demo || '',
    };
    const res = await authFetch(`${API_BASE_URL}/endpoints/projects.php`, 'POST', item, authToken);
    if (res?.status !== 'success' || !res.data?.id) return false;
    setPortfolioData((prev) => ({ ...prev, projects: [...(prev.projects || []), { ...item, ...res.data }] }));
    return true;
  };

  const updateProject = async (id, updatedProject) => {
    const normalized = {
      ...updatedProject,
      showDemo: (updatedProject.showDemo !== false && updatedProject.showDemo !== 0 && updatedProject.showDemo !== '0'),
      isInProgress: Boolean(updatedProject.isInProgress && updatedProject.isInProgress !== '0' && updatedProject.isInProgress !== 0),
      demoUrl: updatedProject.demoUrl || updatedProject.demo || '',
      demo: updatedProject.demoUrl || updatedProject.demo || '',
    };
    const res = await authFetch(`${API_BASE_URL}/endpoints/projects.php?id=${encodeURIComponent(id)}`, 'PUT', normalized, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({
      ...prev,
      projects: (prev.projects || []).map((p) =>
        String(p.id) === String(id) ? { ...p, ...normalized, id: p.id } : p
      ),
    }));
    return true;
  };

  const deleteProject = async (id) => {
    const res = await authFetch(`${API_BASE_URL}/endpoints/projects.php?id=${encodeURIComponent(id)}`, 'DELETE', undefined, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({
      ...prev,
      projects: (prev.projects || []).filter((p) => String(p.id) !== String(id)),
    }));
    return true;
  };

  const addTestimonial = async (testimonial) => {
    const text = testimonial.content || testimonial.quote || '';
    const newTestimonial = {
      ...testimonial,
      content: text,
      quote: text,
      verified: Boolean(testimonial.verified),
    };
    const res = await authFetch(`${API_BASE_URL}/endpoints/testimonials.php`, 'POST', {
      name: testimonial.name || '',
      role: testimonial.role || '',
      company: testimonial.company || '',
      avatar: testimonial.avatar || '',
      rating: testimonial.rating ?? 5,
      content: text,
      date: testimonial.date || new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      verified: Boolean(testimonial.verified),
    }, authToken);
    if (res?.status !== 'success' || !res.data?.id) return false;
    setPortfolioData((prev) => ({ ...prev, testimonials: [ { ...newTestimonial, ...res.data }, ...(prev.testimonials || []) ] }));
    return true;
  };

  const updateTestimonial = async (id, updated) => {
    const text = updated.content !== undefined ? updated.content : (updated.quote || '');
    const res = await authFetch(`${API_BASE_URL}/endpoints/testimonials.php?id=${encodeURIComponent(id)}`, 'PUT', { ...updated, content: text, id }, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({
      ...prev,
      testimonials: (prev.testimonials || []).map((t) =>
        t.id === id ? { ...t, ...updated, content: text, quote: text } : t
      ),
    }));
    return true;
  };

  const deleteTestimonial = async (id) => {
    const res = await authFetch(`${API_BASE_URL}/endpoints/testimonials.php?id=${encodeURIComponent(id)}`, 'DELETE', { id }, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({
      ...prev,
      testimonials: (prev.testimonials || []).filter((t) => t.id !== id),
    }));
    return true;
  };

  const sendMessage = async (msgData) => {
    const res = await authFetch(`${API_BASE_URL}/endpoints/messages.php`, 'POST', msgData, null);
    return res?.status === 'success'
      ? { ok: true, message: res.message }
      : { ok: false, message: res?.message || 'Unable to send your message. Please try again.' };
  };

  const deleteMessage = async (id) => {
    const res = await authFetch(`${API_BASE_URL}/endpoints/messages.php?id=${encodeURIComponent(id)}`, 'DELETE', undefined, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({
      ...prev,
      messages: (prev.messages || []).filter((m) => m.id !== id),
    }));
    return true;
  };

  const toggleStarMessage = async (id) => {
    const current = (portfolioData.messages || []).find((message) => String(message.id) === String(id));
    if (!current) return false;
    const starred = !current.starred;
    const res = await authFetch(`${API_BASE_URL}/endpoints/messages.php?id=${encodeURIComponent(id)}`, 'PUT', { starred }, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({
      ...prev,
      messages: (prev.messages || []).map((m) => (m.id === id ? { ...m, starred } : m)),
    }));
    return true;
  };

  const markMessageRead = async (id) => {
    const res = await authFetch(`${API_BASE_URL}/endpoints/messages.php?id=${encodeURIComponent(id)}`, 'PUT', { read: true }, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({
      ...prev,
      messages: (prev.messages || []).map((m) => (m.id === id ? { ...m, read: true } : m)),
    }));
    return true;
  };

  const updateResumeUrl = async (url) => {
    const res = await authFetch(`${API_BASE_URL}/endpoints/resume.php`, 'PUT', { resumeUrl: url }, authToken);
    if (res?.status !== 'success') return false;
    setPortfolioData((prev) => ({ ...prev, resumeUrl: url, hero: { ...(prev.hero || {}), resumeUrl: url } }));
    return true;
  };

  const exportPortfolioJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(portfolioData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `portfolio_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importPortfolioJSON = (jsonData) => {
    try {
      const parsed = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
      if (parsed && typeof parsed === 'object') {
        setPortfolioData(parsed);
        return true;
      }
    } catch (e) {
      console.error('Import failed:', e);
    }
    return false;
  };

  return {
    addProject,
    updateProject,
    deleteProject,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
    sendMessage,
    deleteMessage,
    toggleStarMessage,
    markMessageRead,
    updateResumeUrl,
    exportPortfolioJSON,
    importPortfolioJSON,
  };
}
