const fs = require('node:fs');
const path = require('node:path');
const { transform } = require('sucrase');
const { REBUILD_DIR, validateTargetDir } = require('./config');

let cachedContent = null;
let cachedTarget = null;

function loadTargetContent(targetDir = REBUILD_DIR) {
  if (cachedContent && cachedTarget === targetDir) {
    return cachedContent;
  }

  // Fast-fail if target is missing
  validateTargetDir(targetDir);

  const contentFile = path.join(targetDir, 'src/data/vccContent.ts');
  if (!fs.existsSync(contentFile)) {
    throw new Error(`[Oracle Error] Authoritative content store not found at: ${contentFile}`);
  }

  const raw = fs.readFileSync(contentFile, 'utf8');
  const { code } = transform(raw, { transforms: ['typescript', 'imports'] });
  const mod = { exports: {} };
  const fn = new Function('module', 'exports', code);
  fn(mod, mod.exports);

  cachedContent = mod.exports;
  cachedTarget = targetDir;
  return cachedContent;
}

function getSiteInfo(targetDir) {
  return loadTargetContent(targetDir).siteInfo;
}

function getNavItems(targetDir) {
  return loadTargetContent(targetDir).navigation;
}

function getStats(targetDir) {
  const content = loadTargetContent(targetDir);
  if (content.about && Array.isArray(content.about.stats)) {
    return content.about.stats.map(s => ({
      value: `${s.target}${s.suffix}`,
      label: s.label
    }));
  }
  return [];
}

function getServices(targetDir) {
  return loadTargetContent(targetDir).services || [];
}

function getServiceBySlug(slug, targetDir) {
  return getServices(targetDir).find(s => s.slug === slug) || null;
}

function getTrainingPrograms(targetDir) {
  return loadTargetContent(targetDir).trainingPrograms || [];
}

function getTrainingBySlug(slug, targetDir) {
  return getTrainingPrograms(targetDir).find(p => p.slug === slug) || null;
}

function getArticles(targetDir) {
  return loadTargetContent(targetDir).insights || [];
}

function getArticleBySlug(slug, targetDir) {
  return getArticles(targetDir).find(a => a.slug === slug) || null;
}

function getTeamMembers(targetDir) {
  return loadTargetContent(targetDir).team || [];
}

function getCaseStudies(targetDir) {
  return loadTargetContent(targetDir).portfolio || [];
}

function getCareers(targetDir) {
  return loadTargetContent(targetDir).careers || [];
}

function getValues(targetDir) {
  const content = loadTargetContent(targetDir);
  return (content.about?.values || []).map(v => v.title);
}

function getEngagementProcess(targetDir) {
  const content = loadTargetContent(targetDir);
  return (content.about?.process || []).map(p => ({
    step: p.num,
    name: p.title
  }));
}

module.exports = {
  loadTargetContent,
  getSiteInfo,
  getNavItems,
  getStats,
  getServices,
  getServiceBySlug,
  getTrainingPrograms,
  getTrainingBySlug,
  getArticles,
  getArticleBySlug,
  getTeamMembers,
  getCaseStudies,
  getCareers,
  getValues,
  getEngagementProcess
};
