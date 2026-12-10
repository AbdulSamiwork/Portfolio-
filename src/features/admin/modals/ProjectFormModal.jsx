import React from 'react';
import { X, Save, Camera } from 'lucide-react';
import { DEMO_TYPES, getDefaultDownloadLabel } from '../../projects/projectDemoUtils.js';
import { CUSTOM_PROJECT_CATEGORY, getProjectCategoryLabel, PROJECT_CATEGORY_PRESETS } from '../../projects/projectCategories.js';

export default function ProjectFormModal({
  isOpen,
  editingId,
  projectForm,
  projectCategories = PROJECT_CATEGORY_PRESETS,
  setProjectForm,
  handleProjectImageFile,
  handleProjectVideoFile,
  onSave,
  onClose,
  inputStyle,
  saving = false,
  videoUploading = false,
  projectError = ''
}) {
  if (!isOpen) return null;

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="admin-modal-header">
          <h3 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>
            {editingId ? 'Edit Project Showcase' : 'Add New Project Showcase'}
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSave}>
          <div className="admin-modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="admin-input-group">
                <label>Project Title</label>
                <input
                  type="text"
                  required
                  value={projectForm.title}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  style={inputStyle}
                  placeholder="e.g. Gristmill Software System"
                />
              </div>
              <div className="admin-input-group">
                <label>Subtitle Tag</label>
                <input
                  type="text"
                  value={projectForm.subtitle}
                  onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                  style={inputStyle}
                  placeholder="e.g. Enterprise Industrial Operations Portal"
                />
              </div>
            </div>

            <div className="admin-input-group">
              <label htmlFor="project-video-url">Project Video (optional)</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <input
                  id="project-video-url"
                  type="url"
                  value={projectForm.videoUrl || ''}
                  onChange={(e) => setProjectForm({ ...projectForm, videoUrl: e.target.value })}
                  style={{ ...inputStyle, flex: '1 1 240px' }}
                  placeholder="Cloudinary video URL (HTTPS)"
                />
                <label className="btn btn-secondary btn-sm" style={{ cursor: videoUploading ? 'wait' : 'pointer', whiteSpace: 'nowrap', opacity: videoUploading ? 0.7 : 1 }}>
                  {videoUploading ? 'Uploading…' : 'Upload MP4 / WebM'}
                  <input type="file" onChange={handleProjectVideoFile} accept="video/mp4,video/webm" disabled={videoUploading} style={{ display: 'none' }} />
                </label>
              </div>
              <small style={{ color: '#94a3b8' }}>MP4 or WebM, up to 50 MB. Uploaded videos are stored on Cloudinary and shown in project details.</small>
              <input aria-label="Video captions WebVTT URL" type="url" value={projectForm.videoCaptionsUrl || ''} onChange={(e) => setProjectForm({ ...projectForm, videoCaptionsUrl: e.target.value })} style={{ ...inputStyle, marginTop: '0.5rem' }} placeholder="Optional captions URL (.vtt, HTTPS)" />
              <small style={{ color: '#94a3b8' }}>Optional WebVTT captions file makes the video accessible without audio.</small>
              {projectForm.videoUrl && (
                <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }} onClick={() => setProjectForm({ ...projectForm, videoUrl: '' })}>
                  Remove video
                </button>
              )}
            </div>

            {/* Cover Image Manager */}
            <div className="admin-input-group">
              <label>Cover Image (URL or Direct Upload)</label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <input
                  type="text"
                  value={projectForm.image}
                  onChange={(e) => setProjectForm({ ...projectForm, image: e.target.value })}
                  style={inputStyle}
                  placeholder="/images/project_gristmill.webp"
                />
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  <Camera size={14} /> Upload
                  <input type="file" onChange={handleProjectImageFile} accept="image/*" style={{ display: 'none' }} />
                </label>
              </div>
            </div>

            <details className="admin-input-group" open>
              <summary style={{ cursor: 'pointer', color: '#e2e8f0', fontWeight: 700 }}>Project media &amp; story (optional)</summary>
              <div style={{ display: 'grid', gap: '0.75rem', marginTop: '0.75rem' }}>
                <div>
                  <label htmlFor="project-gallery-images">Additional screenshots (one HTTPS URL per line; optional caption after |)</label>
                  <textarea id="project-gallery-images" rows={3} value={projectForm.galleryImages || ''} onChange={(e) => setProjectForm({ ...projectForm, galleryImages: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} placeholder="https://res.cloudinary.com/.../dashboard.webp|Dashboard" />
                  <small style={{ color: '#94a3b8' }}>Add up to 12 image URLs. These appear beside the cover image in the project gallery.</small>
                </div>
                <div>
                  <label htmlFor="project-architecture">Architecture flow (one layer per line)</label>
                  <textarea id="project-architecture" rows={3} value={projectForm.architecture || ''} onChange={(e) => setProjectForm({ ...projectForm, architecture: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} placeholder="React frontend\nREST API\nPHP services\nMySQL database" />
                </div>
                <div className="admin-input-group">
                  <label htmlFor="project-role">My contribution</label>
                  <textarea id="project-role" rows={2} value={projectForm.role || ''} onChange={(e) => setProjectForm({ ...projectForm, role: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} placeholder="What you designed or built" />
                </div>
                <div className="admin-input-group">
                  <label htmlFor="project-challenge">Challenge</label>
                  <textarea id="project-challenge" rows={2} value={projectForm.challenge || ''} onChange={(e) => setProjectForm({ ...projectForm, challenge: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} placeholder="The main problem solved" />
                </div>
                <div className="admin-input-group">
                  <label htmlFor="project-outcome">Outcome</label>
                  <textarea id="project-outcome" rows={2} value={projectForm.outcome || ''} onChange={(e) => setProjectForm({ ...projectForm, outcome: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Measurable result or final impact" />
                </div>
              </div>
            </details>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="admin-input-group">
                <label>Category Badge Text</label>
                <input
                  type="text"
                  value={projectForm.categoryBadge}
                  onChange={(e) => setProjectForm({ ...projectForm, categoryBadge: e.target.value })}
                  style={inputStyle}
                  placeholder="Full-Stack Web App"
                />
              </div>
              <div className="admin-input-group">
                <label>Category Filter</label>
                <select
                  value={projectForm.category}
                  onChange={(e) => {
                    const category = e.target.value;
                    const option = projectCategories.find((item) => item.id === category);
                    setProjectForm({
                      ...projectForm,
                      category,
                      categoryLabel: option?.label || '',
                      customCategory: category === CUSTOM_PROJECT_CATEGORY ? '' : projectForm.customCategory,
                    });
                  }}
                  style={inputStyle}
                >
                  {projectCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.label}</option>
                  ))}
                  <option value={CUSTOM_PROJECT_CATEGORY}>+ Add a new category…</option>
                </select>
              </div>
            </div>

            {projectForm.category === CUSTOM_PROJECT_CATEGORY && (
              <div className="admin-input-group">
                <label htmlFor="project-custom-category">New Category Name</label>
                <input
                  id="project-custom-category"
                  type="text"
                  required
                  maxLength={40}
                  value={projectForm.customCategory || ''}
                  onChange={(e) => setProjectForm({ ...projectForm, customCategory: e.target.value, categoryBadge: e.target.value })}
                  style={inputStyle}
                  placeholder="e.g. UI / UX Design, Mobile Apps, Data Science"
                />
                <small style={{ color: '#94a3b8' }}>This category will be available for future projects and appear as a public filter.</small>
              </div>
            )}

            {/* In Progress Status Toggle */}
            <div style={{ background: 'rgba(245, 158, 11, 0.08)', padding: '0.85rem 1rem', borderRadius: '8px', border: '1px solid rgba(245, 158, 11, 0.25)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#fbbf24' }}>In Progress Status</div>
                <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>Displays an "In Progress" badge on the project card</div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={projectForm.isInProgress || false}
                  onChange={(e) => setProjectForm({ ...projectForm, isInProgress: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#f59e0b' }}
                />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff' }}>{projectForm.isInProgress ? 'In Progress' : 'Completed'}</span>
              </label>
            </div>

            <section className="admin-input-group" aria-labelledby="demo-config-heading" style={{ background: 'var(--accent-subtle)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--accent-border)' }}>
              <h4 id="demo-config-heading" style={{ margin: '0 0 0.35rem', color: 'var(--cyan-accent)', fontSize: '0.95rem' }}>Demo Configuration</h4>
              <p style={{ margin: '0 0 0.75rem', color: '#cbd5e1', fontSize: '0.78rem' }}>Choose what visitors can do with this project. Only the selected demo type appears on the public site.</p>
              <label htmlFor="project-demo-type">Demo Type</label>
              <select id="project-demo-type" value={projectForm.demoType || DEMO_TYPES.NONE} onChange={(e) => setProjectForm({ ...projectForm, demoType: e.target.value })} style={inputStyle}>
                <option value={DEMO_TYPES.LIVE}>Live Demo</option>
                <option value={DEMO_TYPES.DOWNLOADABLE}>Downloadable Demo</option>
                <option value={DEMO_TYPES.NONE}>No Demo Available</option>
              </select>

              {projectForm.demoType === DEMO_TYPES.LIVE && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginTop: '0.75rem' }}>
                  <div className="admin-input-group">
                    <label htmlFor="project-live-demo-url">Live Demo URL (HTTPS)</label>
                    <input id="project-live-demo-url" type="url" required value={projectForm.demoUrl || ''} onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })} style={inputStyle} placeholder="https://your-live-demo-app.com" />
                  </div>
                  <div className="admin-input-group">
                    <label htmlFor="project-live-demo-label">Demo Button Label (optional)</label>
                    <input id="project-live-demo-label" value={projectForm.demoButtonLabel || ''} onChange={(e) => setProjectForm({ ...projectForm, demoButtonLabel: e.target.value })} style={inputStyle} placeholder="Live Demo" />
                  </div>
                </div>
              )}

              {projectForm.demoType === DEMO_TYPES.DOWNLOADABLE && (
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="admin-input-group">
                      <label htmlFor="project-download-url">Download URL (required, HTTPS)</label>
                      <input id="project-download-url" type="url" required value={projectForm.demoUrl || ''} onChange={(e) => setProjectForm({ ...projectForm, demoUrl: e.target.value })} style={inputStyle} placeholder="https://github.com/account/project/releases/..." />
                    </div>
                    <div className="admin-input-group">
                      <label htmlFor="project-download-label">Download Button Label</label>
                      <input id="project-download-label" value={projectForm.demoButtonLabel || ''} onChange={(e) => setProjectForm({ ...projectForm, demoButtonLabel: e.target.value })} style={inputStyle} placeholder={getDefaultDownloadLabel(projectForm.demoPlatform, projectForm.demoFileFormat)} />
                    </div>
                    <div className="admin-input-group">
                      <label htmlFor="project-platform">Application Platform</label>
                      <select id="project-platform" value={projectForm.demoPlatform || 'Windows'} onChange={(e) => setProjectForm({ ...projectForm, demoPlatform: e.target.value })} style={inputStyle}>
                        {['Windows', 'macOS', 'Linux', 'Android', 'Other'].map((platform) => <option key={platform} value={platform}>{platform}</option>)}
                      </select>
                      {projectForm.demoPlatform === 'Other' && <input aria-label="Custom platform" value={projectForm.demoPlatformOther || ''} onChange={(e) => setProjectForm({ ...projectForm, demoPlatformOther: e.target.value })} style={{ ...inputStyle, marginTop: '0.5rem' }} placeholder="Enter platform" />}
                    </div>
                    <div className="admin-input-group">
                      <label htmlFor="project-file-format">File Format</label>
                      <select id="project-file-format" value={projectForm.demoFileFormat || '.exe'} onChange={(e) => setProjectForm({ ...projectForm, demoFileFormat: e.target.value })} style={inputStyle}>
                        {['.exe', '.msi', '.zip', '.apk', '.dmg', '.AppImage', 'Other'].map((format) => <option key={format} value={format}>{format}</option>)}
                      </select>
                      {projectForm.demoFileFormat === 'Other' && <input aria-label="Custom file format" value={projectForm.demoFileFormatOther || ''} onChange={(e) => setProjectForm({ ...projectForm, demoFileFormatOther: e.target.value })} style={{ ...inputStyle, marginTop: '0.5rem' }} placeholder="e.g. .tar.gz" />}
                    </div>
                    <div className="admin-input-group">
                      <label htmlFor="project-version">Application Version (optional)</label>
                      <input id="project-version" value={projectForm.demoVersion || ''} onChange={(e) => setProjectForm({ ...projectForm, demoVersion: e.target.value })} style={inputStyle} placeholder="1.0.0" />
                    </div>
                    <div className="admin-input-group">
                      <label htmlFor="project-file-size">File Size (optional)</label>
                      <input id="project-file-size" value={projectForm.demoFileSize || ''} onChange={(e) => setProjectForm({ ...projectForm, demoFileSize: e.target.value })} style={inputStyle} placeholder="e.g. 24 MB" />
                    </div>
                    <div className="admin-input-group">
                      <label htmlFor="project-download-source">Download Source (optional)</label>
                      <input id="project-download-source" type="url" value={projectForm.demoSource || ''} onChange={(e) => setProjectForm({ ...projectForm, demoSource: e.target.value })} style={inputStyle} placeholder="https://github.com/.../releases" />
                    </div>
                    <div className="admin-input-group">
                      <label htmlFor="project-dependencies">Dependencies</label>
                      <input id="project-dependencies" value={projectForm.demoDependencies || ''} onChange={(e) => setProjectForm({ ...projectForm, demoDependencies: e.target.value })} style={inputStyle} placeholder="None" />
                    </div>
                  </div>

                  <details className="rounded-lg border border-white/10 p-3">
                    <summary className="cursor-pointer text-sm font-semibold text-slate-200">Installation guide (optional)</summary>
                    <div className="mt-3 space-y-3">
                      <div className="admin-input-group">
                        <label>Guide Title</label>
                        <input value={projectForm.installationGuide?.title || ''} onChange={(e) => setProjectForm({ ...projectForm, installationGuide: { ...(projectForm.installationGuide || {}), title: e.target.value } })} style={inputStyle} placeholder="Install the application" />
                      </div>
                      <div className="admin-input-group">
                        <label>Introduction</label>
                        <textarea rows={2} value={projectForm.installationGuide?.introduction || ''} onChange={(e) => setProjectForm({ ...projectForm, installationGuide: { ...(projectForm.installationGuide || {}), introduction: e.target.value } })} style={{ ...inputStyle, resize: 'vertical' }} />
                      </div>
                      <div className="admin-input-group">
                        <label>Installation Steps (one step per line)</label>
                        <textarea rows={4} value={projectForm.installationGuide?.steps || ''} onChange={(e) => setProjectForm({ ...projectForm, installationGuide: { ...(projectForm.installationGuide || {}), steps: e.target.value } })} style={{ ...inputStyle, resize: 'vertical' }} />
                      </div>
                      <div className="admin-input-group">
                        <label>Requirements (one per line)</label>
                        <textarea rows={3} value={projectForm.installationGuide?.requirements || ''} onChange={(e) => setProjectForm({ ...projectForm, installationGuide: { ...(projectForm.installationGuide || {}), requirements: e.target.value } })} style={{ ...inputStyle, resize: 'vertical' }} />
                      </div>
                      <div className="admin-input-group">
                        <label>Screenshots (one HTTPS URL per line; optional caption after |)</label>
                        <textarea rows={3} value={projectForm.installationGuide?.screenshots || ''} onChange={(e) => setProjectForm({ ...projectForm, installationGuide: { ...(projectForm.installationGuide || {}), screenshots: e.target.value } })} style={{ ...inputStyle, resize: 'vertical' }} placeholder="https://example.com/setup.png|Setup window" />
                      </div>
                      <div className="admin-input-group">
                        <label>Additional Notes</label>
                        <textarea rows={2} value={projectForm.installationGuide?.notes || ''} onChange={(e) => setProjectForm({ ...projectForm, installationGuide: { ...(projectForm.installationGuide || {}), notes: e.target.value } })} style={{ ...inputStyle, resize: 'vertical' }} />
                      </div>
                    </div>
                  </details>
                </div>
              )}
              {projectError && <p role="alert" className="mt-2 text-sm text-rose-300">{projectError}</p>}
            </section>

            <div className="admin-input-group">
              <label>GitHub Repository URL</label>
              <input
                type="text"
                value={projectForm.github}
                onChange={(e) => setProjectForm({ ...projectForm, github: e.target.value })}
                style={inputStyle}
                placeholder="https://github.com/..."
              />
            </div>

            <div className="admin-input-group">
              <label>Tech Stack Tags (Comma separated)</label>
              <input
                type="text"
                value={projectForm.tech}
                onChange={(e) => setProjectForm({ ...projectForm, tech: e.target.value })}
                style={inputStyle}
                placeholder="React, Core PHP, MySQL, Tailwind"
              />
            </div>

            <div className="admin-input-group">
              <label>Project Summary</label>
              <textarea
                rows={2}
                value={projectForm.summary}
                onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })}
                style={{ ...inputStyle, resize: 'vertical' }}
                placeholder="Short summary..."
              />
            </div>

            <div className="admin-input-group">
              <label>Highlights & Deliverables (One per line)</label>
              <textarea
                rows={3}
                value={projectForm.highlights}
                onChange={(e) => setProjectForm({ ...projectForm, highlights: e.target.value })}
                style={{ ...inputStyle, resize: 'vertical' }}
                placeholder="Architected automated pipeline...&#10;Reduced latency by 45%..."
              />
            </div>
          </div>

          <div className="admin-modal-footer">
            <button type="button" onClick={onClose} className="btn btn-secondary btn-sm">Cancel</button>
            <button type="submit" disabled={saving || videoUploading} className="btn btn-primary btn-sm"><Save size={14} /> {saving ? 'Saving…' : 'Save Project'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
