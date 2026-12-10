import { useState } from 'react';
import { DEMO_TYPES, getDefaultDownloadLabel, getProjectDemoType, validateDemoConfiguration } from '../../projects/projectDemoUtils.js';
import { CUSTOM_PROJECT_CATEGORY, getProjectCategoryLabel } from '../../projects/projectCategories.js';

export function useAdminEntityModals({
  addSkill,
  updateSkill,
  addExperience,
  updateExperience,
  addProject,
  updateProject,
  addEducation,
  updateEducation,
  addTestimonial,
  updateTestimonial,
  uploadFile,
  triggerToast
}) {
  const [modalType, setModalType] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [videoUploading, setVideoUploading] = useState(false);
  const [projectError, setProjectError] = useState('');

  const [skillForm, setSkillForm] = useState({ name: '', category: 'web', level: 'Intermediate', desc: '' });
  const [expForm, setExpForm] = useState({
    role: '', company: '', period: '', domain: 'Full-Stack Web', category: 'web', achievements: '', skills: ''
  });
  const [projectForm, setProjectForm] = useState({
    title: '', subtitle: '', category: 'web', categoryLabel: 'Full-Stack Web', customCategory: '', categoryBadge: 'Full-Stack Web App',
    image: '/images/project_gristmill.webp', videoUrl: '', videoCaptionsUrl: '', galleryImages: '', architecture: '', role: '', challenge: '', outcome: '', tech: '', summary: '', highlights: '',
    github: '', demoType: DEMO_TYPES.NONE, demoButtonLabel: '', demoUrl: '',
    demoPlatform: 'Windows', demoPlatformOther: '', demoFileFormat: '.exe', demoFileFormatOther: '',
    demoVersion: '', demoFileSize: '', demoSource: '', demoDependencies: '',
    installationGuide: { title: '', introduction: '', steps: '', screenshots: '', requirements: '', notes: '' },
    isInProgress: false
  });
  const [eduForm, setEduForm] = useState({
    type: 'certification', title: '', institution: '', period: '', badge: 'Certified', category: 'web', desc: ''
  });
  const [testiForm, setTestiForm] = useState({
    name: '', role: '', company: '',
    avatar: '',
    rating: 5, content: '', date: '', verified: false
  });

  const runSave = async (action, successMessage) => {
    if (saving) return;
    setSaving(true);
    try {
      const saved = await action();
      if (!saved) {
        triggerToast('Save failed. Your form changes are still available to retry.');
        return;
      }
      triggerToast(successMessage);
      setModalType(null);
      setEditingId(null);
    } catch {
      triggerToast('Save failed. Your form changes are still available to retry.');
    } finally {
      setSaving(false);
    }
  };

  const handleProjectImageFile = async (e) => {
    const file = e.target.files[0];
    if (file) {
      triggerToast('Uploading project image...');
      const url = await uploadFile(file);
      if (url) {
        setProjectForm((prev) => ({ ...prev, image: url }));
        triggerToast('Project image attached successfully!');
      }
    }
  };

  const handleProjectVideoFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['video/mp4', 'video/webm'].includes(file.type)) {
      triggerToast('Choose an MP4 or WebM video.');
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      triggerToast('Video must be 50 MB or smaller.');
      return;
    }

    setVideoUploading(true);
    triggerToast('Uploading video to Cloudinary…');
    try {
      const url = await uploadFile(file);
      if (!url || !/^https:\/\/res\.cloudinary\.com\//i.test(url)) {
        triggerToast('Cloudinary video upload failed. Please try again.');
        return;
      }
      setProjectForm((prev) => ({ ...prev, videoUrl: url }));
      triggerToast('Project video uploaded to Cloudinary. Save the project to publish it.');
    } catch {
      triggerToast('Cloudinary video upload failed. Please try again.');
    } finally {
      setVideoUploading(false);
    }
  };

  const handleSaveSkill = (e) => {
    e.preventDefault();
    return runSave(() => editingId ? updateSkill(editingId, skillForm) : addSkill(skillForm), editingId ? 'Skill updated!' : 'New skill added!');
  };

  const handleSaveExp = (e) => {
    e.preventDefault();
    const formattedExp = {
      ...expForm,
      category: expForm.category || 'web',
      achievements: typeof expForm.achievements === 'string'
        ? expForm.achievements.split('\n').map((a) => a.trim()).filter(Boolean)
        : (Array.isArray(expForm.achievements) ? expForm.achievements : []),
      skills: typeof expForm.skills === 'string'
        ? expForm.skills.split(',').map((s) => s.trim()).filter(Boolean)
        : (Array.isArray(expForm.skills) ? expForm.skills : []),
    };
    return runSave(() => editingId ? updateExperience(editingId, formattedExp) : addExperience(formattedExp), editingId ? 'Experience updated successfully!' : 'New experience added successfully!');
  };

  const handleSaveProject = (e) => {
    e.preventDefault();
    const customCategory = String(projectForm.customCategory || '').trim();
    if (projectForm.category === CUSTOM_PROJECT_CATEGORY && !customCategory) {
      setProjectError('Enter a name for the new project category.');
      triggerToast('Enter a name for the new project category.');
      return;
    }
    const category = projectForm.category === CUSTOM_PROJECT_CATEGORY
      ? customCategory
      : projectForm.category;
    const categoryLabel = projectForm.category === CUSTOM_PROJECT_CATEGORY
      ? customCategory
      : (projectForm.categoryLabel || getProjectCategoryLabel(category));
    const demoType = getProjectDemoType(projectForm);
    const demoPlatform = projectForm.demoPlatform === 'Other' ? (projectForm.demoPlatformOther?.trim() || 'Other') : projectForm.demoPlatform;
    const demoFileFormat = projectForm.demoFileFormat === 'Other' ? (projectForm.demoFileFormatOther?.trim() || 'Other') : projectForm.demoFileFormat;
    const validation = validateDemoConfiguration({ ...projectForm, demoType, demoPlatform, demoFileFormat });
    if (validation) {
      setProjectError(validation);
      triggerToast(validation);
      return;
    }
    setProjectError('');
    const guideInput = projectForm.installationGuide || {};
    const formattedProject = {
      ...projectForm,
      category,
      categoryLabel,
      customCategory: '',
      tech: typeof projectForm.tech === 'string'
        ? projectForm.tech.split(',').map((s) => s.trim()).filter(Boolean)
        : projectForm.tech,
      highlights: typeof projectForm.highlights === 'string'
        ? projectForm.highlights.split('\n').map((s) => s.trim()).filter(Boolean)
        : projectForm.highlights,
      galleryImages: String(projectForm.galleryImages || '').split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
        const [url, ...caption] = line.split('|');
        return { url: url.trim(), caption: caption.join('|').trim() };
      }),
      architecture: String(projectForm.architecture || '').split('\n').map((s) => s.trim()).filter(Boolean),
      role: projectForm.role?.trim() || '',
      challenge: projectForm.challenge?.trim() || '',
      outcome: projectForm.outcome?.trim() || '',
      demoType,
      demoPlatform,
      demoFileFormat,
      showDemo: demoType === DEMO_TYPES.LIVE,
      isInProgress: !!projectForm.isInProgress,
      demoUrl: projectForm.demoUrl || projectForm.demo || '',
      installationGuide: {
        title: guideInput.title?.trim() || '',
        introduction: guideInput.introduction?.trim() || '',
        steps: String(guideInput.steps || '').split('\n').map((line) => line.trim()).filter(Boolean),
        screenshots: String(guideInput.screenshots || '').split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
          const [url, ...caption] = line.split('|');
          return { url: url.trim(), caption: caption.join('|').trim() };
        }),
        requirements: String(guideInput.requirements || '').split('\n').map((line) => line.trim()).filter(Boolean),
        notes: guideInput.notes?.trim() || '',
      },
    };
    return runSave(() => editingId ? updateProject(editingId, formattedProject) : addProject(formattedProject), editingId ? 'Project updated!' : 'New project added!');
  };

  const handleSaveEdu = (e) => {
    e.preventDefault();
    return runSave(() => editingId ? updateEducation(editingId, eduForm) : addEducation(eduForm), editingId ? 'Certification updated!' : 'New certification added!');
  };

  const handleSaveTestimonial = (e) => {
    e.preventDefault();
    const payload = {
      ...testiForm,
      content: testiForm.content || testiForm.quote || '',
      quote: testiForm.content || testiForm.quote || '',
    };
    return runSave(() => editingId ? updateTestimonial(editingId, payload) : addTestimonial(payload), editingId ? 'Testimonial updated!' : 'Testimonial added for review!');
  };

  return {
    modalType,
    saving,
    videoUploading,
    projectError,
    setModalType,
    editingId,
    setEditingId,
    skillForm,
    setSkillForm,
    expForm,
    setExpForm,
    projectForm,
    setProjectForm,
    eduForm,
    setEduForm,
    testiForm,
    setTestiForm,
    handleProjectImageFile,
    handleProjectVideoFile,
    handleSaveSkill,
    handleSaveExp,
    handleSaveProject,
    handleSaveEdu,
    handleSaveTestimonial,
  };
}
