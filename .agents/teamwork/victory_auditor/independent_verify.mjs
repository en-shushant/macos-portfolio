import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { transform } from 'sucrase';

const require = createRequire(import.meta.url);
const VCC_DIR = '/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild';

console.log('======================================================================');
console.log('INDEPENDENT POST-VICTORY VERIFICATION ENGINE');
console.log('Target:', VCC_DIR);
console.log('======================================================================\n');

let passCount = 0;
let failCount = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    console.log(`  [PASS] ${testName}`);
    passCount++;
  } else {
    console.error(`  [FAIL] ${testName} - ${details}`);
    failCount++;
  }
}

// ----------------------------------------------------------------------
// 1. Production Build & Distribution Artifact Audit
// ----------------------------------------------------------------------
console.log('--- 1. Production Build & Distribution Artifact Audit ---');
const distDir = path.join(VCC_DIR, 'dist');
assert(fs.existsSync(distDir), 'dist/ directory exists');

const distIndex = path.join(distDir, 'index.html');
assert(fs.existsSync(distIndex), 'dist/index.html exists');

const indexHtmlContent = fs.readFileSync(distIndex, 'utf8');
assert(indexHtmlContent.includes('<div id="root">'), 'dist/index.html contains #root container');
assert(indexHtmlContent.includes('rel="icon"'), 'dist/index.html contains favicon link');
assert(indexHtmlContent.includes('Vision Core Consulting'), 'dist/index.html contains corporate brand title');
assert(indexHtmlContent.includes('/assets/index-'), 'dist/index.html references bundled JS/CSS assets');

const assetsDir = path.join(distDir, 'assets');
assert(fs.existsSync(assetsDir), 'dist/assets directory exists');
const assetFiles = fs.readdirSync(assetsDir);
const hasJs = assetFiles.some(f => f.endsWith('.js'));
const hasCss = assetFiles.some(f => f.endsWith('.css'));
assert(hasJs, 'dist/assets contains compiled JS bundles');
assert(hasCss, 'dist/assets contains compiled CSS bundles');

// ----------------------------------------------------------------------
// 2. Docker & Nginx Deployment Configuration Audit
// ----------------------------------------------------------------------
console.log('\n--- 2. Docker & Nginx Deployment Configuration Audit ---');
const dockerfilePath = path.join(VCC_DIR, 'Dockerfile');
assert(fs.existsSync(dockerfilePath), 'Dockerfile exists');
const dockerfileContent = fs.readFileSync(dockerfilePath, 'utf8');
assert(dockerfileContent.includes('FROM nginx:'), 'Dockerfile uses nginx base image');
assert(dockerfileContent.includes('COPY dist/ /usr/share/nginx/html/'), 'Dockerfile copies dist/ to nginx root');
assert(dockerfileContent.includes('COPY nginx.conf /etc/nginx/conf.d/default.conf'), 'Dockerfile copies nginx.conf');

const nginxConfPath = path.join(VCC_DIR, 'nginx.conf');
assert(fs.existsSync(nginxConfPath), 'nginx.conf exists');
const nginxContent = fs.readFileSync(nginxConfPath, 'utf8');
assert(nginxContent.includes('try_files $uri $uri/ /index.html;'), 'nginx.conf implements SPA fallback to /index.html');
assert(nginxContent.includes('gzip on;'), 'nginx.conf enables gzip compression');
assert(nginxContent.includes('expires 1y;'), 'nginx.conf sets 1-year immutable cache on assets');

// ----------------------------------------------------------------------
// 3. Form Validation Unit & Boundary Testing (Direct Contact.tsx Execution)
// ----------------------------------------------------------------------
console.log('\n--- 3. Contact Form Validation Unit Testing ---');
const contactTsxPath = path.join(VCC_DIR, 'src/pages/Contact.tsx');
assert(fs.existsSync(contactTsxPath), 'Contact.tsx exists');

const contactRaw = fs.readFileSync(contactTsxPath, 'utf8');
const { code: contactCode } = transform(contactRaw, {
  transforms: ['typescript', 'imports', 'jsx']
});

const nodeModulesDir = path.join(VCC_DIR, 'node_modules');
const customReq = (id) => {
  if (id === 'react') return require(path.join(nodeModulesDir, 'react'));
  if (id === 'lucide-react') return require(path.join(nodeModulesDir, 'lucide-react'));
  if (id === 'react-router-dom') return { useLocation: () => ({ search: '' }) };
  if (id.includes('vccContent')) {
    const rawContent = fs.readFileSync(path.join(VCC_DIR, 'src/data/vccContent.ts'), 'utf8');
    const { code: cCode } = transform(rawContent, { transforms: ['typescript', 'imports'] });
    const cMod = { exports: {} };
    new Function('module', 'exports', cCode)(cMod, cMod.exports);
    return cMod.exports;
  }
  return {};
};

const cMod = { exports: {} };
new Function('module', 'exports', 'require', '__filename', '__dirname', contactCode)(
  cMod,
  cMod.exports,
  customReq,
  contactTsxPath,
  path.dirname(contactTsxPath)
);

const { validateContactForm } = cMod.exports;
assert(typeof validateContactForm === 'function', 'validateContactForm is exported as a callable function');

// Test Empty Inputs
const emptyRes = validateContactForm({ fullName: '', email: '', message: '' });
assert(!emptyRes.valid, 'Empty inputs rejected');
assert(emptyRes.fieldErrors.fullName === 'Full name is required.', 'Full name required error flagged');
assert(emptyRes.fieldErrors.email === 'Email address is required.', 'Email required error flagged');
assert(emptyRes.fieldErrors.message === 'Message is required.', 'Message required error flagged');

// Test 1-character name
const shortNameRes = validateContactForm({ fullName: 'A', email: 'test@example.com', message: 'Valid long message here' });
assert(!shortNameRes.valid && shortNameRes.fieldErrors.fullName.includes('at least 2 characters'), '1-char name rejected');

// Test Malformed Emails per RFC 5322
const malformedEmails = [
  'plainaddress',
  '#@%^%#$@#$@#.com',
  '@missingusername.com',
  'user@.com',
  'user@com',
  'user name@example.com',
  'user@domain..com',
  '   ',
  'user@domain,com'
];
for (const email of malformedEmails) {
  const badRes = validateContactForm({ fullName: 'Valid Name', email, message: 'Valid message content' });
  assert(!badRes.valid, `Malformed email rejected: ${email}`);
}

// Test Short Message (< 10 chars)
const shortMsgRes = validateContactForm({ fullName: 'Valid Name', email: 'test@example.com', message: 'Too short' });
assert(!shortMsgRes.valid && shortMsgRes.fieldErrors.message.includes('at least 10 characters'), 'Short message (<10 chars) rejected');

// Test Valid Input with Nepali Unicode
const validNepaliRes = validateContactForm({
  fullName: 'सुशान्त शर्मा',
  email: 'shushant@visioncore.com.np',
  message: 'हाम्रो संस्थाको लागि नयाँ एआई परामर्श सेवा चाहिएको छ।'
});
assert(validNepaliRes.valid, 'Valid input with Nepali Unicode characters accepted');

// Test Adversarial XSS & Injection Payloads
const xssRes = validateContactForm({
  fullName: '<script>alert("xss")</script>',
  email: 'safe.inquiry@visioncore.com.np',
  message: 'Safe inquiry message with symbols: \' " & < > and newline \n\n details.'
});
assert(xssRes.valid, 'Adversarial symbols safely handled without parser crash');

// ----------------------------------------------------------------------
// 4. Content Data Store Completeness & Authenticity
// ----------------------------------------------------------------------
console.log('\n--- 4. Content Store Completeness & Authenticity ---');
const contentFilePath = path.join(VCC_DIR, 'src/data/vccContent.ts');
const contentRaw = fs.readFileSync(contentFilePath, 'utf8');
const { code: contentCode } = transform(contentRaw, { transforms: ['typescript', 'imports'] });
const contentMod = { exports: {} };
new Function('module', 'exports', contentCode)(contentMod, contentMod.exports);
const { siteInfo, services, trainingPrograms, portfolio, insights, team, careers, about } = contentMod.exports;

assert(siteInfo && siteInfo.companyName.includes('Vision Core'), 'SiteInfo contains Vision Core');
assert(siteInfo.registrations && siteInfo.registrations.length >= 3, 'SiteInfo contains at least 3 official registrations');
assert(services && services.length === 7, `Services catalog contains exactly 7 practice areas (found ${services.length})`);
assert(trainingPrograms && trainingPrograms.length === 4, `Training catalog contains exactly 4 programs (found ${trainingPrograms.length})`);
assert(team && team.length >= 8, `Team roster contains at least 8 members (found ${team.length})`);
assert(portfolio && portfolio.length === 6, `Portfolio contains 6 case studies (found ${portfolio.length})`);
assert(insights && insights.length === 6, `Insights contains 6 articles (found ${insights.length})`);
assert(careers && careers.length === 3, `Careers contains 3 open positions (found ${careers.length})`);
assert(about && about.stats && about.stats.length === 5, `About contains 5 stat card metrics (found ${about.stats.length})`);

// ----------------------------------------------------------------------
// 5. Layout & Design System Guardrails
// ----------------------------------------------------------------------
console.log('\n--- 5. Layout & Design System Guardrails ---');
const layoutTsx = fs.readFileSync(path.join(VCC_DIR, 'src/components/Layout.tsx'), 'utf8');
assert(layoutTsx.includes('overflow-x-clip'), 'Layout enforces overflow-x-clip to prevent mobile horizontal scroll');
assert(layoutTsx.includes('<TopUtilityBar />'), 'Layout mounts TopUtilityBar');
assert(layoutTsx.includes('<StickyHeader'), 'Layout mounts StickyHeader');
assert(layoutTsx.includes('<MobileDrawer'), 'Layout mounts MobileDrawer');
assert(layoutTsx.includes('<Footer />'), 'Layout mounts Footer');

const stickyTsx = fs.readFileSync(path.join(VCC_DIR, 'src/components/StickyHeader.tsx'), 'utf8');
assert(stickyTsx.includes('logo-icon-white.png'), 'StickyHeader references squircle logo');
assert(stickyTsx.includes('scrollY > 50'), 'StickyHeader triggers blur/height compression past 50px scroll');
assert(stickyTsx.includes('Work with us'), 'StickyHeader includes primary CTA button');
assert(stickyTsx.includes('home-btn-shine'), 'StickyHeader CTA includes button shine animation');

const utilityTsx = fs.readFileSync(path.join(VCC_DIR, 'src/components/TopUtilityBar.tsx'), 'utf8');
assert(utilityTsx.includes('+9779856065291') || utilityTsx.includes('+977-9856065291'), 'Utility bar includes direct phone link');
assert(utilityTsx.includes('info@visioncore.com.np'), 'Utility bar includes email link');
assert(utilityTsx.includes('Pokhara Metropolitan City–26, Kaski, Nepal'), 'Utility bar includes Pokhara office location');
assert(utilityTsx.includes('rel="noopener noreferrer"'), 'Utility bar secures external social links');

const footerTsx = fs.readFileSync(path.join(VCC_DIR, 'src/components/Footer.tsx'), 'utf8');
assert(footerTsx.includes('Request a Consultation'), 'Footer includes upper consultation ribbon CTA');
assert(footerTsx.includes('Explore Training'), 'Footer includes secondary training CTA');
assert(footerTsx.includes('new Date().getFullYear()'), 'Footer uses dynamic current year for copyright');
assert(footerTsx.includes('scrollToTop'), 'Footer provides back-to-top button');

const homeTsx = fs.readFileSync(path.join(VCC_DIR, 'src/pages/Home.tsx'), 'utf8');
assert(homeTsx.includes('hero-aurora'), 'Home features dark aurora hero section');
assert(homeTsx.includes('From insight to impact'), 'Home renders primary headline');
assert(homeTsx.includes('stat-overlap-section'), 'Home includes overlapping stat cards section');
assert(homeTsx.includes('-mt-14 md:-mt-20'), 'Stat section applies negative top margin overlap');
assert(homeTsx.includes('tabular-nums'), 'Stat cards use tabular-nums to prevent reflow');

console.log('\n======================================================================');
console.log(`INDEPENDENT AUDIT SUMMARY:`);
console.log(`  PASSED: ${passCount}`);
console.log(`  FAILED: ${failCount}`);
console.log('======================================================================\n');

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('ALL INDEPENDENT VERIFICATION CHECKS PASSED WITH 100% SUCCESS.');
  process.exit(0);
}
