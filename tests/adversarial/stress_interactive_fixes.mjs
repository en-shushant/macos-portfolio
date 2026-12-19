import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { transform } from 'sucrase';

const REBUILD_DIR = '/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild';
const vccRequire = createRequire(path.join(REBUILD_DIR, 'package.json'));

const React = vccRequire('react');
const ReactDOM = vccRequire('react-dom');
const ReactDOMClient = vccRequire('react-dom/client');
const { MemoryRouter } = vccRequire('react-router-dom');

console.log('======================================================================');
console.log('CHALLENGER M1 ITERATION 2-1: DEEP INTERACTIVE STRESS HARNESS');
console.log('Target:', REBUILD_DIR);
console.log('======================================================================\n');

let pass = 0;
let fail = 0;
const defects = [];

function check(testName, condition, details = '') {
  if (condition) {
    pass++;
    console.log(`  [PASS] ${testName}`);
  } else {
    fail++;
    console.log(`  [FAIL] ${testName}`);
    if (details) console.log(`         -> ${details}`);
    defects.push({ testName, details });
  }
}

// Helper to compile TSX using sucrase
function loadModule(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { code } = transform(raw, { transforms: ['jsx', 'typescript', 'imports'] });
  const mod = { exports: {} };
  const customReq = (id) => {
    if (id === 'react') return React;
    if (id === 'react-dom') return ReactDOM;
    if (id === 'react-router-dom') return vccRequire('react-router-dom');
    if (id === 'lucide-react') return vccRequire('lucide-react');
    if (id.startsWith('./') || id.startsWith('../')) {
      const target = path.resolve(path.dirname(filePath), id);
      const candidates = [target + '.tsx', target + '.ts', target + '.jsx', target + '.js', target];
      const match = candidates.find(c => fs.existsSync(c) && !fs.statSync(c).isDirectory());
      if (match) return loadModule(match);
    }
    return vccRequire(id);
  };
  const fn = new Function('module', 'exports', 'require', 'React', '__filename', '__dirname', code);
  fn(mod, mod.exports, customReq, React, filePath, path.dirname(filePath));
  return mod.exports;
}

// ----------------------------------------------------------------------
// 1. STICKY HEADER ADVERSARIAL STRESS TESTS
// ----------------------------------------------------------------------
console.log('\n--- SUITE 1: StickyHeader Height & Scroll Transitions ---');

const stickyHeaderPath = path.join(REBUILD_DIR, 'src/components/StickyHeader.tsx');
const stickyHeaderContent = fs.readFileSync(stickyHeaderPath, 'utf8');

// 1.1 AST / Code verification
check(
  'SH-STRESS-01: StickyHeader applies h-16 (not h-18) when scrolled',
  stickyHeaderContent.includes('h-16 md:h-20') && !stickyHeaderContent.includes('h-18'),
  'StickyHeader must use standard Tailwind class h-16 md:h-20 on scroll'
);

check(
  'SH-STRESS-02: StickyHeader applies h-20 md:h-24 when at top (unscrolled)',
  stickyHeaderContent.includes('h-20 md:h-24'),
  'StickyHeader must use h-20 md:h-24 when not scrolled'
);

// 1.2 Compiled CSS rule inspection
const distCssDir = path.join(REBUILD_DIR, 'dist/assets');
const cssFiles = fs.existsSync(distCssDir) ? fs.readdirSync(distCssDir).filter(f => f.endsWith('.css')) : [];
assert.ok(cssFiles.length > 0, 'Production CSS bundle must exist');
const compiledCss = fs.readFileSync(path.join(distCssDir, cssFiles[0]), 'utf8');

check(
  'SH-STRESS-03: Compiled CSS includes valid rule for .h-16 (height: 4rem / 64px)',
  compiledCss.includes('.h-16{height:4rem}') || compiledCss.includes('.h-16{height: 4rem}'),
  'Production CSS must contain .h-16 definition'
);

check(
  'SH-STRESS-04: Compiled CSS includes valid rule for .h-20 (height: 5rem / 80px)',
  compiledCss.includes('.h-20{height:5rem}') || compiledCss.includes('.h-20{height: 5rem}'),
  'Production CSS must contain .h-20 definition'
);

check(
  'SH-STRESS-05: Compiled CSS includes responsive md:h-20 rule',
  compiledCss.includes('md\\:h-20{height:5rem}') || compiledCss.includes('md\\:h-20{height: 5rem}'),
  'Production CSS must contain md:h-20 definition'
);

check(
  'SH-STRESS-06: Compiled CSS completely omits non-standard .h-18',
  !compiledCss.includes('.h-18{') && !compiledCss.includes('h-18{'),
  'Production CSS must not contain orphan or bogus .h-18 class'
);

// 1.3 DOM Scroll Behavior and Lifecycle
{
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: true
  });
  global.window = dom.window;
  global.document = dom.window.document;
  try {
    Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true, writable: true });
  } catch (e) {
    // Node.js built-in navigator can be used as fallback
  }

  let registeredListener = null;
  let registeredOptions = null;
  const originalAddEventListener = dom.window.addEventListener;
  const originalRemoveEventListener = dom.window.removeEventListener;

  dom.window.addEventListener = (type, listener, options) => {
    if (type === 'scroll') {
      registeredListener = listener;
      registeredOptions = options;
    }
    return originalAddEventListener.call(dom.window, type, listener, options);
  };

  let removedListener = null;
  dom.window.removeEventListener = (type, listener, options) => {
    if (type === 'scroll') {
      removedListener = listener;
    }
    return originalRemoveEventListener.call(dom.window, type, listener, options);
  };

  const StickyHeaderMod = loadModule(stickyHeaderPath);
  const StickyHeader = StickyHeaderMod.StickyHeader;

  const root = ReactDOMClient.createRoot(dom.window.document.getElementById('root'));

  // Render initial (unscrolled)
  dom.window.scrollY = 0;
  ReactDOM.flushSync(() => {
    root.render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(StickyHeader, {
          isMobileDrawerOpen: false,
          onToggleMobileDrawer: () => {}
        })
      )
    );
  });

  const headerElem = dom.window.document.querySelector('header');
  const initialClass = headerElem ? headerElem.className : '';
  const initialHasH20 = initialClass.includes('h-20');
  const initialHasH24 = initialClass.includes('md:h-24');

  check(
    'SH-STRESS-07: Unscrolled header renders h-20 md:h-24 in live DOM',
    initialHasH20 && initialHasH24,
    `Initial classes: ${initialClass}`
  );

  check(
    'SH-STRESS-08: Scroll listener registered with { passive: true }',
    registeredOptions && registeredOptions.passive === true,
    `Options: ${JSON.stringify(registeredOptions)}`
  );

  // Trigger scroll to 100px
  dom.window.scrollY = 100;
  if (registeredListener) {
    ReactDOM.flushSync(() => {
      registeredListener();
    });
  }

  const scrolledClass = headerElem ? headerElem.className : '';
  const scrolledHasH16 = scrolledClass.includes('h-16');
  const scrolledHasMdH20 = scrolledClass.includes('md:h-20');
  const scrolledDoesNotCollapse = !scrolledClass.includes('h-0') && !scrolledClass.includes('h-auto');

  check(
    'SH-STRESS-09: Scrolled header transitions to h-16 md:h-20 without collapsing mobile height',
    scrolledHasH16 && scrolledHasMdH20 && scrolledDoesNotCollapse,
    `Scrolled classes: ${scrolledClass}`
  );

  // Unmount and verify cleanup
  ReactDOM.flushSync(() => {
    root.unmount();
  });

  check(
    'SH-STRESS-10: Scroll listener is properly cleaned up on unmount',
    removedListener === registeredListener && registeredListener !== null,
    'removeEventListener must be invoked on unmount with the exact scroll handler'
  );
}

// ----------------------------------------------------------------------
// 2. MOBILE DRAWER RESIZE & BODY SCROLL LOCK RESET
// ----------------------------------------------------------------------
console.log('\n--- SUITE 2: MobileDrawer Resize & Body Scroll Lock Reset ---');

const mobileDrawerPath = path.join(REBUILD_DIR, 'src/components/MobileDrawer.tsx');
const MobileDrawerMod = loadModule(mobileDrawerPath);
const MobileDrawer = MobileDrawerMod.MobileDrawer;

// 2.1 Standard Open -> Lock Body Scroll
{
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: true
  });
  global.window = dom.window;
  global.document = dom.window.document;
  global.KeyboardEvent = dom.window.KeyboardEvent;
  global.Event = dom.window.Event;

  dom.window.innerWidth = 375; // Mobile screen width
  const root = ReactDOMClient.createRoot(dom.window.document.getElementById('root'));

  let closeCalled = false;
  const onClose = () => { closeCalled = true; };

  ReactDOM.flushSync(() => {
    root.render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(MobileDrawer, { isOpen: true, onClose })
      )
    );
  });

  check(
    'MD-STRESS-01: Opening drawer locks body overflow (document.body.style.overflow === "hidden")',
    dom.window.document.body.style.overflow === 'hidden',
    `Actual overflow: "${dom.window.document.body.style.overflow}"`
  );

  // 2.2 Resize window to desktop (>= 1024px)
  dom.window.innerWidth = 1024;
  dom.window.dispatchEvent(new dom.window.Event('resize'));

  check(
    'MD-STRESS-02: Window resize to 1024px triggers onClose callback',
    closeCalled === true,
    'Resize >= 1024px must invoke onClose'
  );

  // Re-render with isOpen: false (as Layout would do on callback)
  ReactDOM.flushSync(() => {
    root.render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(MobileDrawer, { isOpen: false, onClose })
      )
    );
  });

  check(
    'MD-STRESS-03: Setting isOpen: false restores body overflow to empty string ("")',
    dom.window.document.body.style.overflow === '',
    `Actual overflow: "${dom.window.document.body.style.overflow}"`
  );

  root.unmount();
}

// 2.3 Unmount Safety: Unmounting while open clears scroll lock
{
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: true
  });
  global.window = dom.window;
  global.document = dom.window.document;

  dom.window.innerWidth = 375;
  const root = ReactDOMClient.createRoot(dom.window.document.getElementById('root'));

  ReactDOM.flushSync(() => {
    root.render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(MobileDrawer, { isOpen: true, onClose: () => {} })
      )
    );
  });

  assert.equal(dom.window.document.body.style.overflow, 'hidden');

  // Suddenly unmount component while drawer was open
  ReactDOM.flushSync(() => {
    root.unmount();
  });

  check(
    'MD-STRESS-04: Component unmount while open restores body overflow to empty string ("")',
    dom.window.document.body.style.overflow === '',
    `Actual overflow after unmount: "${dom.window.document.body.style.overflow}"`
  );
}

// 2.4 Immediate mount on Desktop with isOpen: true
{
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: true
  });
  global.window = dom.window;
  global.document = dom.window.document;

  dom.window.innerWidth = 1280; // Desktop screen width
  const root = ReactDOMClient.createRoot(dom.window.document.getElementById('root'));

  let desktopCloseTriggered = false;
  ReactDOM.flushSync(() => {
    root.render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(MobileDrawer, { isOpen: true, onClose: () => { desktopCloseTriggered = true; } })
      )
    );
  });

  check(
    'MD-STRESS-05: Mounting with isOpen: true on desktop (1280px) immediately triggers onClose without locking overflow',
    desktopCloseTriggered === true && dom.window.document.body.style.overflow === '',
    `desktopCloseTriggered=${desktopCloseTriggered}, overflow="${dom.window.document.body.style.overflow}"`
  );

  root.unmount();
}

// 2.5 Keyboard Escape Key handling
{
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost/',
    pretendToBeVisual: true
  });
  global.window = dom.window;
  global.document = dom.window.document;
  global.KeyboardEvent = dom.window.KeyboardEvent;

  dom.window.innerWidth = 375;
  const root = ReactDOMClient.createRoot(dom.window.document.getElementById('root'));

  let escapeTriggered = false;
  ReactDOM.flushSync(() => {
    root.render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(MobileDrawer, { isOpen: true, onClose: () => { escapeTriggered = true; } })
      )
    );
  });

  const escEvent = new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
  dom.window.dispatchEvent(escEvent);

  check(
    'MD-STRESS-06: Escape key press dispatches onClose handler',
    escapeTriggered === true,
    'Escape key must trigger onClose'
  );

  root.unmount();
}

// ----------------------------------------------------------------------
// 3. CONTACT FORM VALIDATION & EDGE CASES
// ----------------------------------------------------------------------
console.log('\n--- SUITE 3: Contact Form Validation & Edge Cases ---');

const contactPath = path.join(REBUILD_DIR, 'src/pages/Contact.tsx');
const ContactMod = loadModule(contactPath);
const { validateContactForm } = ContactMod;

check(
  'CF-STRESS-01: validateContactForm is exported as a standalone function',
  typeof validateContactForm === 'function',
  'validateContactForm must be exported for SSR test harness integration'
);

// 3.1 Exhaustive RFC 5322 Email Validation Matrix
const adversarialEmails = [
  // Malformed: Should FAIL
  { email: 'user@domain..com', valid: false, desc: 'consecutive dots in domain' },
  { email: 'user@.com', valid: false, desc: 'dot directly after @' },
  { email: 'user@com', valid: false, desc: 'missing dot in domain (single label)' },
  { email: '@domain.com', valid: false, desc: 'missing local part' },
  { email: 'user@', valid: false, desc: 'missing domain part' },
  { email: 'user name@domain.com', valid: false, desc: 'space in local part' },
  { email: 'user@domain .com', valid: false, desc: 'space in domain' },
  { email: 'user@domain,com', valid: false, desc: 'comma instead of dot' },
  { email: 'user@-domain.com', valid: false, desc: 'domain starting with hyphen' },
  { email: 'user@domain-.com', valid: false, desc: 'domain ending with hyphen' },
  { email: 'plainaddress', valid: false, desc: 'no @ and no domain' },
  { email: 'user@domain..com', valid: false, desc: 'consecutive dots in domain' },
  { email: '   ', valid: false, desc: 'whitespace string' },
  { email: '""@domain.com', valid: false, desc: 'empty quotes in localpart' },
  
  // Valid: Should PASS
  { email: 'info@visioncore.com.np', valid: true, desc: 'authentic corporate email with multi-part TLD' },
  { email: 'john.doe@company.org', valid: true, desc: 'standard dot separated email' },
  { email: 'trainee+enroll@gmail.com', valid: true, desc: 'email with + tag' },
  { email: 'first_last-123@sub.domain.co', valid: true, desc: 'complex valid localpart with subdomain' }
];

let emailTestsPassed = true;
const emailFailures = [];

for (const testCase of adversarialEmails) {
  const result = validateContactForm({
    fullName: 'Test User',
    email: testCase.email,
    message: 'Valid enquiry message with more than 10 characters.'
  });

  const hasEmailError = Boolean(result.fieldErrors && result.fieldErrors.email);
  const actualValid = !hasEmailError;

  if (actualValid !== testCase.valid) {
    emailTestsPassed = false;
    emailFailures.push(`"${testCase.email}" (${testCase.desc}): expected valid=${testCase.valid}, got valid=${actualValid}`);
  }
}

check(
  'CF-STRESS-02: RFC 5322 Email Validation Matrix (18 edge cases)',
  emailTestsPassed,
  emailFailures.join('; ')
);

// 3.2 Full Name Length Boundary Tests
const fullNameCases = [
  { name: '', valid: false, desc: 'empty string' },
  { name: '   ', valid: false, desc: 'whitespace only' },
  { name: 'A', valid: false, desc: 'single character "A"' },
  { name: ' 1 ', valid: false, desc: 'single char with spaces' },
  { name: 'Al', valid: true, desc: 'boundary: 2 characters ("Al")' },
  { name: 'Dr', valid: true, desc: 'boundary: 2 characters ("Dr")' },
  { name: 'Shushant Sharma', valid: true, desc: 'full legal name' },
  { name: 'सुशान्त शर्मा', valid: true, desc: 'Nepali Unicode string >= 2 chars' }
];

let nameTestsPassed = true;
const nameFailures = [];

for (const testCase of fullNameCases) {
  const result = validateContactForm({
    fullName: testCase.name,
    email: 'info@visioncore.com.np',
    message: 'Valid enquiry message with more than 10 characters.'
  });

  const hasNameError = Boolean(result.fieldErrors && result.fieldErrors.fullName);
  const actualValid = !hasNameError;

  if (actualValid !== testCase.valid) {
    nameTestsPassed = false;
    nameFailures.push(`"${testCase.name}" (${testCase.desc}): expected valid=${testCase.valid}, got valid=${actualValid}`);
  }
}

check(
  'CF-STRESS-03: Full Name boundary tests (rejection of < 2 chars, acceptance of >= 2 chars & Unicode)',
  nameTestsPassed,
  nameFailures.join('; ')
);

// 3.3 Message Length Boundary Tests
const messageCases = [
  { msg: '', valid: false, desc: 'empty string' },
  { msg: '         ', valid: false, desc: 'whitespace only' },
  { msg: 'Short', valid: false, desc: '5 chars (< 10)' },
  { msg: '123456789', valid: false, desc: 'boundary: exactly 9 chars (< 10)' },
  { msg: '1234567890', valid: true, desc: 'boundary: exactly 10 chars (>= 10)' },
  { msg: 'This is a valid enquiry message over 10 characters.', valid: true, desc: 'standard message' }
];

let msgTestsPassed = true;
const msgFailures = [];

for (const testCase of messageCases) {
  const result = validateContactForm({
    fullName: 'Shushant Sharma',
    email: 'info@visioncore.com.np',
    message: testCase.msg
  });

  const hasMsgError = Boolean(result.fieldErrors && result.fieldErrors.message);
  const actualValid = !hasMsgError;

  if (actualValid !== testCase.valid) {
    msgTestsPassed = false;
    msgFailures.push(`"${testCase.msg}" (${testCase.desc}): expected valid=${testCase.valid}, got valid=${actualValid}`);
  }
}

check(
  'CF-STRESS-04: Message length boundary tests (rejection of < 10 chars, acceptance of >= 10 chars)',
  msgTestsPassed,
  msgFailures.join('; ')
);

// 3.4 Mailto Fallback Link & DOM presence
{
  const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost/contact',
    pretendToBeVisual: true
  });
  global.window = dom.window;
  global.document = dom.window.document;
  try {
    Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true, writable: true });
  } catch (e) {}

  const Contact = ContactMod.default;
  const root = ReactDOMClient.createRoot(dom.window.document.getElementById('root'));

  ReactDOM.flushSync(() => {
    root.render(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/contact'] },
        React.createElement(Contact)
      )
    );
  });

  const mailtoLink = dom.window.document.querySelector('a#mailto-fallback-link');
  const mailtoHref = mailtoLink ? mailtoLink.getAttribute('href') : '';

  check(
    'CF-STRESS-05: Accessible mailto fallback link present in Contact DOM (#mailto-fallback-link)',
    Boolean(mailtoLink) && mailtoHref.startsWith('mailto:info@visioncore.com.np'),
    `Found mailtoHref: "${mailtoHref}"`
  );

  check(
    'CF-STRESS-06: Mailto fallback URI includes properly encoded subject & body parameters',
    mailtoHref.includes('?subject=') && mailtoHref.includes('&body='),
    `Found mailtoHref: "${mailtoHref}"`
  );

  // 3.5 Test Form Submission & Error Banner mailto link
  const form = dom.window.document.querySelector('form#contact-enquiry-form');
  const submitBtn = dom.window.document.querySelector('button#submit-enquiry-btn');

  // Submit with empty fields
  ReactDOM.flushSync(() => {
    form.dispatchEvent(new dom.window.Event('submit', { cancelable: true, bubbles: true }));
  });

  const errorBanner = dom.window.document.querySelector('#form-error-banner');
  const errorText = errorBanner ? errorBanner.textContent : '';
  const errorMailtoLink = errorBanner ? errorBanner.querySelector('a[href^="mailto:"]') : null;

  check(
    'CF-STRESS-07: Invalid submission displays error banner with full name requirement',
    Boolean(errorBanner) && errorText.includes('Full name is required.'),
    `Error text: "${errorText}"`
  );

  check(
    'CF-STRESS-08: Error banner embeds direct mailto link for offline / submission issue fallback',
    Boolean(errorMailtoLink) && errorMailtoLink.getAttribute('href').startsWith('mailto:info@visioncore.com.np'),
    'Error banner must offer immediate mailto fallback'
  );

  root.unmount();
}

// ----------------------------------------------------------------------
// 4. SUMMARY & EMPIRICAL VERDICT
// ----------------------------------------------------------------------
console.log('\n======================================================================');
console.log(`TOTAL EMPIRICAL STRESS TESTS : ${pass + fail}`);
console.log(`PASSED                       : ${pass}`);
console.log(`FAILED                       : ${fail}`);
console.log('======================================================================');

if (fail > 0) {
  console.log('\nDEFECTS DETECTED:');
  defects.forEach((d, i) => {
    console.log(`${i + 1}. [${d.testName}] -> ${d.details}`);
  });
  process.exit(1);
} else {
  console.log('\nEMPIRICAL VERDICT: ALL INTERACTIVE FIXES ROBUST & HARDENED.');
  process.exit(0);
}
