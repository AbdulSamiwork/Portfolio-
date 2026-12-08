import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultPortfolioData } from '../src/data/defaultPortfolioData.js';
import { mergePortfolioData } from '../src/services/portfolioDataMerge.js';

test('missing API data falls back to bundled defaults', () => {
  assert.equal(mergePortfolioData(null), defaultPortfolioData);
});

test('an explicitly empty collection stays empty instead of restoring defaults', () => {
  const merged = mergePortfolioData({ projects: [], testimonials: [], skills: [], experiences: [], education: [] });
  assert.deepEqual(merged.projects, []);
  assert.deepEqual(merged.testimonials, []);
  assert.deepEqual(merged.skills, []);
  assert.deepEqual(merged.experiences, []);
  assert.deepEqual(merged.education, []);
});

test('missing collections use defaults while populated API collections win', () => {
  const project = { id: 'db-1', title: 'Database project', showDemo: 0 };
  const merged = mergePortfolioData({ projects: [project] });
  assert.equal(merged.projects.length, 1);
  assert.equal(merged.projects[0].showDemo, false);
  assert.deepEqual(merged.testimonials, defaultPortfolioData.testimonials);
});

test('an intentionally empty highlights list is preserved', () => {
  const merged = mergePortfolioData({ about: { highlights: [] } });
  assert.deepEqual(merged.about.highlights, []);
});
