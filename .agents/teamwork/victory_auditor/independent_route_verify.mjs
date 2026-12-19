import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { transform } from 'sucrase';

const require = createRequire(import.meta.url);
const VCC_DIR = '/Users/vikram/File System/Personal Folder/IT/shushant-portfolio/vcc_rebuild';
const nodeModulesDir = path.join(VCC_DIR, 'node_modules');

const React = require(path.join(nodeModulesDir, 'react'));
const ReactDOMServer = require(path.join(nodeModulesDir, 'react-dom/server'));
const { MemoryRouter } = require(path.join(nodeModulesDir, 'react-router-dom/dist/index.js'));

global.React = React;
globalThis.React = React;
global.window = {
  scrollY: 0,
  innerWidth: 1200,
  innerHeight: 800,
  addEventListener: () => {},
  removeEventListener: () => {},
  scrollTo: () => {}
};

console.log('======================================================================');
console.log('INDEPENDENT ROUTE SSR FIDELITY CHECKER');
console.log('======================================================================\n');

// Load App component via dynamic sucrase compilation
const moduleCache = new Map();
function loadComponent(targetPath) {
  const candidates = [
    targetPath + '.tsx',
    targetPath + '.ts',
    targetPath + '.jsx',
    targetPath + '.js',
    path.join(targetPath, 'index.tsx'),
    path.join(targetPath, 'index.ts'),
    targetPath
  ];
  const resolvedPath = candidates.find(c => fs.existsSync(c) && !fs.statSync(c).isDirectory());
  if (!resolvedPath) throw new Error(`Cannot resolve: ${targetPath}`);
  if (moduleCache.has(resolvedPath)) return moduleCache.get(resolvedPath);

  const raw = fs.readFileSync(resolvedPath, 'utf8');
  const { code } = transform(raw, { transforms: ['jsx', 'typescript', 'imports'], production: true });
  const mod = { exports: {} };
  moduleCache.set(resolvedPath, mod.exports);

  const customRequire = (id) => {
    if (id === 'react') return React;
    if (id === 'react-dom/server') return ReactDOMServer;
    if (id === 'react-router-dom') return require(path.join(nodeModulesDir, 'react-router-dom/dist/index.js'));
    if (id === 'lucide-react') return require(path.join(nodeModulesDir, 'lucide-react'));
    if (id === 'clsx') return (...args) => args.filter(Boolean).join(' ');
    if (id === 'tailwind-merge') return { twMerge: (...args) => args.filter(Boolean).join(' ') };

    if (id.startsWith('./') || id.startsWith('../')) {
      return loadComponent(path.resolve(path.dirname(resolvedPath), id));
    }
    return require(id);
  };

  const fn = new Function('module', 'exports', 'require', 'React', '__filename', '__dirname', code);
  fn(mod, mod.exports, customRequire, React, resolvedPath, path.dirname(resolvedPath));
  moduleCache.set(resolvedPath, mod.exports);
  return mod.exports;
}

const appMod = loadComponent(path.join(VCC_DIR, 'src/App'));
const App = appMod.default || appMod;

const routesToTest = [
  { path: '/', mustInclude: ['From insight to impact', 'Work with us', 'Consulting · Research · Technology · Skills'] },
  { path: '/about', mustInclude: ['What We Stand For', 'Built on expertise', 'Vision Core'] },
  { path: '/teams', mustInclude: ['Executive Leadership', 'The people behind the work'] },
  { path: '/services', mustInclude: ['Expertise across seven service areas', 'Management &amp; Institutional Consulting', 'IT &amp; Digital Solutions'] },
  { path: '/services/it-digital', mustInclude: ['Key Practice Offerings &amp; Deliverables', 'Engagement Methodology'] },
  { path: '/services/ai-emerging-tech', mustInclude: ['Key Practice Offerings &amp; Deliverables', 'Engagement Methodology'] },
  { path: '/portfolio', mustInclude: ['Selected assignments', 'A sample of our consulting, research, technology and training work'] },
  { path: '/training', mustInclude: ['Practical learning that creates real skills', 'Vocational Training', 'AI/ML Training'] },
  { path: '/training/ai-ml', mustInclude: ['AI/ML Training', 'Delivery &amp; Learning Methodology'] },
  { path: '/insights', mustInclude: ['Ideas, research and practical perspectives', 'Generative AI in Nepal'] },
  { path: '/insights/generative-ai-nepal-starting-points', mustInclude: ['Generative AI in Nepal: practical starting points for organizations', 'Back to All Insights'] },
  { path: '/careers', mustInclude: ['Join the Vision Core team', 'Current Openings', 'Apply for position'] },
  { path: '/contact', mustInclude: ['Let us talk about your project', 'Registered Office', 'Send Message'] },
  { path: '/non-existent-route-xyz', mustInclude: ['404 - Page Not Found', 'Return Home'] }
];

let pass = 0;
let fail = 0;

for (const r of routesToTest) {
  try {
    const vnode = React.createElement(MemoryRouter, { initialEntries: [r.path] }, React.createElement(App));
    const html = ReactDOMServer.renderToStaticMarkup(vnode);

    let allFound = true;
    for (const phrase of r.mustInclude) {
      if (!html.includes(phrase)) {
        allFound = false;
        console.error(`  [FAIL] Route ${r.path} missing phrase: "${phrase}"`);
      }
    }

    if (allFound) {
      console.log(`  [PASS] Route ${r.path} rendered successfully with full content (${html.length} bytes)`);
      pass++;
    } else {
      fail++;
    }
  } catch (err) {
    console.error(`  [FAIL] Route ${r.path} threw error: ${err.message}`);
    fail++;
  }
}

console.log(`\n======================================================================`);
console.log(`ROUTE SSR AUDIT SUMMARY:`);
console.log(`  PASSED: ${pass}`);
console.log(`  FAILED: ${fail}`);
console.log(`======================================================================\n`);

if (fail > 0) process.exit(1);
process.exit(0);
