const path = require('node:path');
const fs = require('node:fs');

const ROOT_DIR = path.resolve(__dirname, '../../..');

// Target directory resolution: strictly target vcc_rebuild
const TARGET_PREF = process.env.VCC_TARGET_PREF || 'rebuild';
const REBUILD_DIR = process.env.VCC_TARGET_DIR || path.join(ROOT_DIR, 'vcc_rebuild');

function validateTargetDir(targetDir) {
  if (!targetDir || !fs.existsSync(targetDir)) {
    throw new Error(`[E2E Target Error] Target directory does not exist: "${targetDir}"`);
  }
  const pkgJson = path.join(targetDir, 'package.json');
  if (!fs.existsSync(pkgJson)) {
    throw new Error(`[E2E Target Error] Target directory missing package.json: "${targetDir}"`);
  }
  const srcDir = path.join(targetDir, 'src');
  if (!fs.existsSync(srcDir)) {
    throw new Error(`[E2E Target Error] Target directory missing src/: "${targetDir}"`);
  }
  return true;
}

const VIEWPORTS = {
  compactMobile: { width: 320, height: 568, name: 'compact-mobile', isMobile: true, maxCols: 1 },
  mobile: { width: 375, height: 667, name: 'mobile', isMobile: true, maxCols: 1 },
  tablet: { width: 768, height: 1024, name: 'tablet', isTablet: true, maxCols: 2 },
  desktop: { width: 1024, height: 768, name: 'desktop', isDesktop: true, minCols: 3 },
  wideDesktop: { width: 1440, height: 900, name: 'wide-desktop', isDesktop: true, minCols: 4 }
};

const REQUIRED_ROUTES = [
  '/',
  '/about',
  '/teams',
  '/services',
  '/portfolio',
  '/training',
  '/insights',
  '/careers',
  '/contact'
];

const REQUIRED_SERVICE_SLUGS = [
  'management-consulting',
  'research-studies',
  'it-digital',
  'project-procurement',
  'capacity-development',
  'ai-emerging-tech',
  'vocational-skills'
];

const REQUIRED_TRAINING_SLUGS = [
  'vocational',
  'professional',
  'it-digital',
  'ai-ml'
];

const REQUIRED_INSIGHT_SLUGS = [
  'generative-ai-nepal-starting-points',
  'skills-that-get-people-hired',
  'digital-transformation-start-with-workflow',
  'evidence-based-research-de-risks-decisions',
  'ai-productivity-practical-toolkit',
  'from-insight-to-impact'
];

const BRAND_TOKENS = {
  navy: '#060f24',
  azure: '#2563eb',
  cyan: '#06b6d4',
  white: '#ffffff',
  steel: '#5b6b7f'
};

module.exports = {
  ROOT_DIR,
  REBUILD_DIR,
  TARGET_PREF,
  validateTargetDir,
  VIEWPORTS,
  REQUIRED_ROUTES,
  REQUIRED_SERVICE_SLUGS,
  REQUIRED_TRAINING_SLUGS,
  REQUIRED_INSIGHT_SLUGS,
  BRAND_TOKENS
};
