import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_TYPES,
  getDefaultDownloadLabel,
  getProjectDemoType,
  getProjectSlug,
  hasInstallationGuide,
  validateDemoConfiguration,
} from '../src/features/projects/projectDemoUtils.js';

test('demo type selects Live Demo, Downloadable Demo, or no public demo', () => {
  assert.equal(getProjectDemoType({ demoType: DEMO_TYPES.LIVE, demoUrl: 'https://demo.example.com' }), DEMO_TYPES.LIVE);
  assert.equal(getProjectDemoType({ demoType: DEMO_TYPES.DOWNLOADABLE, demoUrl: 'https://files.example.com/app.exe' }), DEMO_TYPES.DOWNLOADABLE);
  assert.equal(getProjectDemoType({ demoType: DEMO_TYPES.NONE, demoUrl: 'https://demo.example.com' }), DEMO_TYPES.NONE);
});

test('legacy demo records infer Live Demo only when an HTTPS URL is configured', () => {
  assert.equal(getProjectDemoType({ showDemo: 1, demoUrl: 'https://demo.example.com' }), DEMO_TYPES.LIVE);
  assert.equal(getProjectDemoType({ showDemo: 1, demoUrl: '' }), DEMO_TYPES.NONE);
  assert.equal(getProjectDemoType({ showDemo: 1, demoUrl: 'http://demo.example.com' }), DEMO_TYPES.NONE);
});

test('downloadable demos require an HTTPS URL, platform, and file format', () => {
  const base = { demoType: DEMO_TYPES.DOWNLOADABLE, demoUrl: 'https://files.example.com/app.exe', demoPlatform: 'Windows', demoFileFormat: '.exe' };
  assert.equal(validateDemoConfiguration(base), '');
  assert.match(validateDemoConfiguration({ ...base, demoUrl: '' }), /download URL/i);
  assert.match(validateDemoConfiguration({ ...base, demoPlatform: '' }), /platform/i);
  assert.match(validateDemoConfiguration({ ...base, demoFileFormat: '' }), /file format/i);
});

test('Windows executable labels and reusable guide detection work', () => {
  assert.equal(getDefaultDownloadLabel('Windows', '.exe'), 'Download for Windows (.exe)');
  assert.equal(getDefaultDownloadLabel('Android', '.apk'), 'Download for Android (.apk)');
  assert.equal(hasInstallationGuide({ title: 'Setup only' }), false);
  assert.equal(hasInstallationGuide({ steps: ['Run the installer'] }), true);
});

test('installation route slugs are project-specific and stable by id', () => {
  assert.equal(getProjectSlug({ id: 8, title: 'Quick Dry Cleaning' }), 'quick-dry-cleaning-8');
});
