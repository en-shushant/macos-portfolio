import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const REBUILD_DIR = '/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild';
const vccRequire = createRequire(path.join(REBUILD_DIR, 'package.json'));

const esbuild = vccRequire('esbuild');
const React = vccRequire('react');
const ReactDOMServer = vccRequire('react-dom/server');

// Load JSDOM from UTTE studio or fallback
let JSDOM;
try {
  JSDOM = vccRequire('jsdom').JSDOM;
} catch (e1) {
  try {
    const jsdomMod = await import('/Users/vikram/File System/Personal Folder/IT/UTTE Website/studio/node_modules/jsdom/lib/api.js');
    JSDOM = jsdomMod.JSDOM;
  } catch (e2) {
    JSDOM = null;
  }
}

console.log('======================================================================');
console.log('ADVERSARIAL STRESS TEST SUITE — CHALLENGER M1-1');
console.log('Target Directory:', REBUILD_DIR);
console.log('======================================================================\n');

let passCount = 0;
let failCount = 0;
const findings = [];

function recordResult(testName, passed, details) {
  if (passed) {
    passCount++;
    console.log(`  [PASS] ${testName}`);
  } else {
    failCount++;
    console.log(`  [FAIL] ${testName}`);
    console.log(`         -> ${details}`);
    findings.push({ testName, details });
  }
}

// -----------------------------------------------------------------------------
// MODULE 1: CONTACT FORM VALIDATION & STATE RESILIENCY
// -----------------------------------------------------------------------------
console.log('--- MODULE 1: Contact Form Validation & State Edge Cases ---');

const contactTsx = fs.readFileSync(path.join(REBUILD_DIR, 'src/pages/Contact.tsx'), 'utf8');

// 1.1: RFC 5322 Email regex audit
// Extract validateEmail regex from Contact.tsx
const emailRegexMatch = contactTsx.match(/const re = (\/.*?\/)/);
assert.ok(emailRegexMatch, 'validateEmail regex should be extractable from Contact.tsx');
const contactEmailRegex = new RegExp(emailRegexMatch[1].slice(1, -1));

const malformedEmails = [
  { email: 'user@domain..com', reason: 'consecutive dots in domain' },
  { email: 'user@.com', reason: 'missing domain name before TLD' },
  { email: 'user@com', reason: 'single-label domain / missing dot TLD' },
  { email: 'user name@example.com', reason: 'space in localpart' },
  { email: 'plainaddress', reason: 'no @ symbol' },
  { email: '#@%^%#$@#$@#.com', reason: 'invalid special chars in domain' },
  { email: '   ', reason: 'whitespace string' },
  { email: 'user@domain,com', reason: 'comma instead of dot' }
];

let rejectedMalformed = 0;
const acceptedMalformed = [];
for (const item of malformedEmails) {
  const isAccepted = contactEmailRegex.test(item.email);
  if (!isAccepted) {
    rejectedMalformed++;
  } else {
    acceptedMalformed.push(`${item.email} (${item.reason})`);
  }
}

if (acceptedMalformed.length === 0) {
  recordResult('ADV-CF-01: RFC 5322 malformed email rejection', true);
} else {
  recordResult(
    'ADV-CF-01: RFC 5322 malformed email rejection',
    false,
    `Contact.tsx validateEmail regex accepts malformed emails: ${acceptedMalformed.join(', ')}`
  );
}

// 1.2: Minimum Full Name boundary length check
const fullNameBoundaryMatch = contactTsx.includes('fullName.trim().length < 2');
if (fullNameBoundaryMatch) {
  recordResult('ADV-CF-02: Minimum full name length (>= 2 chars) enforced', true);
} else {
  recordResult(
    'ADV-CF-02: Minimum full name length (>= 2 chars) enforced',
    false,
    'Contact.tsx only checks `!formData.fullName.trim()`. 1-character names (e.g. "A") are accepted without error.'
  );
}

// 1.3: Mailto fallback implementation check
const hasMailtoFallback = contactTsx.includes('mailto:') && (
  contactTsx.includes('generateMailtoFallback') || 
  contactTsx.includes('mailtoFallback') || 
  contactTsx.includes('subject=')
);
if (hasMailtoFallback) {
  recordResult('ADV-CF-03: Mailto fallback link/mechanism present in form', true);
} else {
  recordResult(
    'ADV-CF-03: Mailto fallback link/mechanism present in form',
    false,
    'PROJECT.md and Test PI-05 require a mailto: fallback for the contact form, but Contact.tsx has no form-level mailto fallback.'
  );
}

// 1.4: Unmount safety during submission timeout
const hasTimeoutCleanup = contactTsx.includes('clearTimeout') || contactTsx.includes('isMounted');
if (hasTimeoutCleanup) {
  recordResult('ADV-CF-04: Form submission timeout cleanup on component unmount', true);
} else {
  recordResult(
    'ADV-CF-04: Form submission timeout cleanup on component unmount',
    false,
    'Contact.tsx uses `setTimeout(() => setStatus("success"), 500)` without capturing timer ID or cleaning up on unmount.'
  );
}

// -----------------------------------------------------------------------------
// MODULE 2: STICKY HEADER SCROLL BEHAVIOR & CSS AUDIT
// -----------------------------------------------------------------------------
console.log('\n--- MODULE 2: Sticky Header Scroll Behavior & CSS Classes ---');

const headerTsx = fs.readFileSync(path.join(REBUILD_DIR, 'src/components/StickyHeader.tsx'), 'utf8');
const tailwindConfig = fs.readFileSync(path.join(REBUILD_DIR, 'tailwind.config.js'), 'utf8');

// Check dist css
const distDir = path.join(REBUILD_DIR, 'dist/assets');
const cssFiles = fs.readdirSync(distDir).filter(f => f.endsWith('.css'));
assert.ok(cssFiles.length > 0, 'Compiled CSS must exist in dist/assets');
const compiledCss = fs.readFileSync(path.join(distDir, cssFiles[0]), 'utf8');

// 2.1: Verify h-18 in StickyHeader.tsx vs compiled CSS
const usesH18 = headerTsx.includes('h-18');
const tailwindExtends18 = tailwindConfig.includes("'18'") || tailwindConfig.includes('"18"') || tailwindConfig.includes('18:');
const compiledHasH18 = compiledCss.includes('.h-18') || compiledCss.includes('h-18');

if (!usesH18) {
  recordResult('ADV-SH-01: Valid Tailwind height classes used in StickyHeader', true);
} else if (tailwindExtends18 && compiledHasH18) {
  recordResult('ADV-SH-01: h-18 defined in Tailwind config and compiled to CSS', true);
} else {
  recordResult(
    'ADV-SH-01: Valid Tailwind height classes used in StickyHeader',
    false,
    'StickyHeader.tsx line 86 uses `h-18` when scrolled, but `18` is NOT in Tailwind default spacing nor tailwind.config.js, so `.h-18` is completely missing from compiled CSS. Scrolled header has unset height on mobile viewports (< 768px).'
  );
}

// 2.2: Passive scroll listener check
const usesPassiveScroll = headerTsx.includes("{ passive: true }");
recordResult(
  'ADV-SH-02: Scroll event listener is registered as passive',
  usesPassiveScroll,
  'StickyHeader should use passive scroll listener for 60fps performance.'
);

// 2.3: Scroll listener cleanup check
const removesScrollListener = headerTsx.includes("removeEventListener('scroll', handleScroll)");
recordResult(
  'ADV-SH-03: Scroll event listener is cleaned up on unmount',
  removesScrollListener,
  'StickyHeader must remove scroll event listener during effect cleanup.'
);

// -----------------------------------------------------------------------------
// MODULE 3: MOBILE DRAWER SCROLL LOCKING & VIEWPORT RESIZE
// -----------------------------------------------------------------------------
console.log('\n--- MODULE 3: Mobile Navigation Drawer Keyboard & Scroll Lock ---');

const drawerTsx = fs.readFileSync(path.join(REBUILD_DIR, 'src/components/MobileDrawer.tsx'), 'utf8');
const layoutTsx = fs.readFileSync(path.join(REBUILD_DIR, 'src/components/Layout.tsx'), 'utf8');

// 3.1: Escape key listener check
const handlesEscape = drawerTsx.includes("e.key === 'Escape'");
recordResult(
  'ADV-MD-01: Mobile drawer dismisses on Escape key',
  handlesEscape,
  'MobileDrawer must handle Escape key for accessibility.'
);

// 3.2: Body scroll locking check
const locksBodyScroll = drawerTsx.includes("document.body.style.overflow = 'hidden'");
const resetsBodyScroll = drawerTsx.includes("document.body.style.overflow = ''");
recordResult(
  'ADV-MD-02: Mobile drawer locks and restores document.body.style.overflow',
  locksBodyScroll && resetsBodyScroll,
  'MobileDrawer must lock body overflow when open and restore when closed.'
);

// 3.3: Route change auto-close check
const closesOnRouteChange = drawerTsx.includes('location.pathname') && drawerTsx.includes('onClose()');
recordResult(
  'ADV-MD-03: Mobile drawer auto-closes on route change',
  closesOnRouteChange,
  'MobileDrawer must close on route transition.'
);

// 3.4: Viewport resize from mobile to desktop while drawer is open
// Check if MobileDrawer or Layout has a window resize listener to close the drawer or reset overflow
const hasResizeListener = drawerTsx.includes('resize') || layoutTsx.includes('resize');
if (hasResizeListener) {
  recordResult('ADV-MD-04: Viewport resize to desktop clears mobile scroll lock', true);
} else {
  recordResult(
    'ADV-MD-04: Viewport resize to desktop clears mobile scroll lock',
    false,
    'Neither MobileDrawer nor Layout listens to window resize. If a user opens the mobile drawer and rotates their device or resizes their browser window >= 1024px (desktop), the drawer is visually hidden via `lg:hidden`, but `document.body.style.overflow` remains locked at `hidden`, freezing desktop page scrolling.'
  );
}

// -----------------------------------------------------------------------------
// MODULE 4: ROUTE TRANSITIONS & DYNAMIC SUBROUTES
// -----------------------------------------------------------------------------
console.log('\n--- MODULE 4: Route Transitions & Dynamic Subroutes ---');

// Compile and test real App component across routes
const bundledApp = esbuild.buildSync({
  entryPoints: [path.join(REBUILD_DIR, 'src/App.tsx')],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'node',
  external: ['react', 'react-dom', 'react-router-dom', 'lucide-react']
});

const appMod = { exports: {} };
const evalFn = new Function('require', 'module', 'exports', bundledApp.outputFiles[0].text);
// Provide a require function that can resolve react-router-dom from vcc_rebuild
const customRequire = (id) => {
  if (id === 'react') return React;
  if (id === 'react-dom/server') return ReactDOMServer;
  return vccRequire(id);
};

globalThis.React = React;
evalFn(customRequire, appMod, appMod.exports);
const App = appMod.exports.default;
const { MemoryRouter } = vccRequire('react-router-dom');

const routeVerificationMatrix = [
  { path: '/', expectedContent: 'From insight to impact', label: 'Home Page' },
  { path: '/about', expectedContent: 'What We Stand For', label: 'About Us Page' },
  { path: '/teams', expectedContent: 'Leadership', label: 'Teams Page' },
  { path: '/services', expectedContent: 'Expertise across seven service areas', label: 'Services Catalog' },
  { path: '/services/it-digital', expectedContent: 'IT &amp; Digital Solutions', label: 'Dynamic Service Slug (/services/it-digital)' },
  { path: '/services/non-existent-slug', expectedContent: 'Service Not Found', label: 'Invalid Service Slug Fallback' },
  { path: '/portfolio', expectedContent: 'Selected assignments', label: 'Portfolio Page' },
  { path: '/training', expectedContent: 'Practical learning that creates real skills', label: 'Training Catalog' },
  { path: '/training/ai-ml', expectedContent: 'AI/ML Training', label: 'Dynamic Training Slug (/training/ai-ml)' },
  { path: '/training/non-existent-slug', expectedContent: 'Program Not Found', label: 'Invalid Training Slug Fallback' },
  { path: '/insights', expectedContent: 'Ideas, research and practical perspectives', label: 'Insights Catalog' },
  { path: '/insights/generative-ai-nepal-starting-points', expectedContent: 'Generative AI in Nepal', label: 'Dynamic Insight Slug' },
  { path: '/insights/ai-future-nepal', expectedContent: 'Article Not Found', label: 'Dynamic Insight Slug (/insights/ai-future-nepal) Fallback' },
  { path: '/careers', expectedContent: 'Careers', label: 'Careers Page' },
  { path: '/contact', expectedContent: 'Let us talk about your project', label: 'Contact Us Page' },
  { path: '/invalid-route', expectedContent: 'Error 404', label: 'Completely Invalid Route (/invalid-route) 404' }
];

for (const routeItem of routeVerificationMatrix) {
  try {
    const renderedHtml = ReactDOMServer.renderToString(
      React.createElement(MemoryRouter, { initialEntries: [routeItem.path] }, React.createElement(App))
    );
    const hasExpected = renderedHtml.includes(routeItem.expectedContent);
    recordResult(
      `ADV-RT: Route ${routeItem.path} (${routeItem.label})`,
      hasExpected,
      `Expected output to contain "${routeItem.expectedContent}", but it was missing.`
    );
  } catch (err) {
    recordResult(
      `ADV-RT: Route ${routeItem.path} (${routeItem.label})`,
      false,
      `Crash rendering route: ${err.message}`
    );
  }
}

// 4.2: ScrollToTop component test
const scrollToTopTsx = fs.readFileSync(path.join(REBUILD_DIR, 'src/components/ScrollToTop.tsx'), 'utf8');
const hasInstantScroll = scrollToTopTsx.includes("window.scrollTo({ top: 0, left: 0, behavior: 'instant' })");
const hasHashScroll = scrollToTopTsx.includes('element.scrollIntoView');
recordResult(
  'ADV-ST-01: ScrollToTop handles instant reset and hash scrolling',
  hasInstantScroll && hasHashScroll,
  'ScrollToTop must perform instant scroll to 0,0 on route change and smooth scroll for hashes.'
);

// -----------------------------------------------------------------------------
// MODULE 5: E2E TEST SUITE SYNTHETIC MOCK AUDIT
// -----------------------------------------------------------------------------
console.log('\n--- MODULE 5: E2E Test Suite Oracle & Real Code Parity Audit ---');

const e2eContextJs = fs.readFileSync('/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/tests/e2e/harness/context.js', 'utf8');
const e2eSimulatorJs = fs.readFileSync('/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/tests/e2e/harness/form_simulator.js', 'utf8');

const usesSyntheticHtmlMock = e2eContextJs.includes('renderDOM()') && e2eContextJs.includes('<!doctype html>');
const usesSyntheticFormSimulator = e2eSimulatorJs.includes('class ContactFormSimulator');

recordResult(
  'ADV-OR-01: E2E test harness relies on synthetic HTML mock generator instead of rendering real React App',
  !usesSyntheticHtmlMock, // Inverted: we want to flag this finding
  'tests/e2e/harness/context.js contains a 700+ line synthetic HTML mock generator (`renderDOM()`) that outputs hardcoded HTML strings rather than rendering real React components or inspecting built DOM. As a consequence, CSS/Tailwind class defects (like `h-18`) and component logic omissions (like 1-char name validation) went undetected.'
);

recordResult(
  'ADV-OR-02: Contact form tests run against ContactFormSimulator instead of Contact.tsx',
  !usesSyntheticFormSimulator, // Inverted: we want to flag this finding
  'tests/e2e/tier2_boundary_corner/03_form_boundaries.test.js and tier3 tests execute against `ContactFormSimulator` class in form_simulator.js (which implements RFC 5322 regex, fullName length >= 2, and mailto fallback), masking the fact that `Contact.tsx` does not implement these rules.'
);

// -----------------------------------------------------------------------------
// SUMMARY & VERDICT
// -----------------------------------------------------------------------------
console.log('\n======================================================================');
console.log(`TOTAL ADVERSARIAL TESTS : ${passCount + failCount}`);
console.log(`PASSED                  : ${passCount}`);
console.log(`FAILED / DEFECTS FOUND  : ${failCount}`);
console.log('======================================================================');

if (failCount > 0) {
  console.log('\nDEFECTS & ADVERSARIAL CHALLENGES REQUIRING ATTENTION:');
  findings.forEach((f, i) => {
    console.log(`\n${i + 1}. [${f.testName}]`);
    console.log(`   ${f.details}`);
  });
}
console.log('\n');
