const fs = require('node:fs');
const path = require('node:path');
const { transform } = require('sucrase');
const {
  REBUILD_DIR,
  validateTargetDir,
  VIEWPORTS,
  REQUIRED_ROUTES,
  REQUIRED_SERVICE_SLUGS,
  REQUIRED_TRAINING_SLUGS,
  REQUIRED_INSIGHT_SLUGS
} = require('./config');
const DOMHelper = require('./dom');

class TestContext {
  constructor(options = {}) {
    this.targetDir = options.target === 'reference'
      ? options.target
      : (process.env.VCC_TARGET_DIR || REBUILD_DIR);

    // Fast-fail immediately if target does not exist
    validateTargetDir(this.targetDir);

    this.currentViewport = options.viewport || VIEWPORTS.desktop;
    this.currentRoute = '/';
    this.routeHistory = ['/'];
    this.scrollY = 0;
    this.mobileDrawerOpen = false;
    this.activePortfolioFilter = 'All';
    this.activeServiceAccordionIndex = null;
    this.activeTrainingAccordionIndex = null;

    // Initialize React & Component Loader from targetDir
    this.initComponentLoader();
  }

  initComponentLoader() {
    const nodeModulesDir = path.join(this.targetDir, 'node_modules');
    this.React = require(path.join(nodeModulesDir, 'react'));
    this.ReactDOMServer = require(path.join(nodeModulesDir, 'react-dom/server'));
    this.rrd = require(path.join(nodeModulesDir, 'react-router-dom/dist/index.js'));
    this.MemoryRouter = this.rrd.MemoryRouter;

    global.React = this.React;
    globalThis.React = this.React;

    this.moduleCache = new Map();
    const appMod = this.loadComponent(path.join(this.targetDir, 'src/App'));
    this.App = appMod.default || appMod;
  }

  loadComponent(targetPath) {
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
    if (!resolvedPath) {
      throw new Error(`[ComponentLoader Error] Cannot resolve file: ${targetPath}`);
    }

    if (this.moduleCache.has(resolvedPath)) {
      return this.moduleCache.get(resolvedPath);
    }

    const raw = fs.readFileSync(resolvedPath, 'utf8');
    const { code } = transform(raw, {
      transforms: ['jsx', 'typescript', 'imports'],
      production: true
    });

    const mod = { exports: {} };
    this.moduleCache.set(resolvedPath, mod.exports);

    const customRequire = (id) => {
      if (id === 'react') return this.React;
      if (id === 'react-dom/server') return this.ReactDOMServer;
      if (id === 'react-router-dom') return this.rrd;
      if (id === 'lucide-react') return require(path.join(this.targetDir, 'node_modules/lucide-react'));
      if (id === 'clsx') return (...args) => args.filter(Boolean).join(' ');
      if (id === 'tailwind-merge') return { twMerge: (...args) => args.filter(Boolean).join(' ') };

      if (id.startsWith('./') || id.startsWith('../')) {
        const dir = path.dirname(resolvedPath);
        return this.loadComponent(path.resolve(dir, id));
      }
      return require(id);
    };

    const fn = new Function('module', 'exports', 'require', 'React', '__filename', '__dirname', code);
    fn(mod, mod.exports, customRequire, this.React, resolvedPath, path.dirname(resolvedPath));

    this.moduleCache.set(resolvedPath, mod.exports);
    return mod.exports;
  }

  setViewport(viewportKeyOrObject) {
    if (typeof viewportKeyOrObject === 'string') {
      this.currentViewport = VIEWPORTS[viewportKeyOrObject] || VIEWPORTS.desktop;
    } else {
      this.currentViewport = viewportKeyOrObject;
    }
    if (this.currentViewport.width >= 1024) {
      this.mobileDrawerOpen = false;
    }
    return this.currentViewport;
  }

  scrollTo(x, y) {
    this.scrollY = y;
  }

  isHeaderCompressed() {
    return this.scrollY > 50;
  }

  toggleMobileDrawer() {
    this.mobileDrawerOpen = !this.mobileDrawerOpen;
    return this.mobileDrawerOpen;
  }

  navigate(route) {
    let normalized = route.toLowerCase();
    if (normalized.length > 1 && normalized.endsWith('/')) {
      normalized = normalized.slice(0, -1);
    }

    this.currentRoute = normalized;
    this.routeHistory.push(normalized);
    this.scrollY = 0;
    this.mobileDrawerOpen = false;

    return this.resolveRouteState(normalized);
  }

  resolveRouteState(route) {
    const isPrimary = REQUIRED_ROUTES.includes(route);
    if (isPrimary) {
      return { route, type: 'primary', valid: true };
    }
    if (route.startsWith('/services/')) {
      const slug = route.replace('/services/', '');
      const valid = REQUIRED_SERVICE_SLUGS.includes(slug);
      return { route, type: 'service_detail', slug, valid };
    }
    if (route.startsWith('/training/')) {
      const slug = route.replace('/training/', '');
      const valid = REQUIRED_TRAINING_SLUGS.includes(slug);
      return { route, type: 'training_detail', slug, valid };
    }
    if (route.startsWith('/insights/')) {
      const slug = route.replace('/insights/', '');
      const valid = REQUIRED_INSIGHT_SLUGS.includes(slug);
      return { route, type: 'insight_detail', slug, valid };
    }
    return { route, type: 'not_found', valid: false };
  }

  /**
   * Genuine SSR Execution of target vcc_rebuild App component
   */
  renderDOM() {
    // Provide minimal window shim for scroll & viewport queries during render
    global.window = {
      scrollY: this.scrollY,
      innerWidth: this.currentViewport.width,
      innerHeight: this.currentViewport.height,
      addEventListener: () => {},
      removeEventListener: () => {},
      scrollTo: () => {}
    };

    const vnode = this.React.createElement(
      this.MemoryRouter,
      { initialEntries: [this.currentRoute] },
      this.React.createElement(this.App, {
        isScrolled: this.isHeaderCompressed(),
        isMobileDrawerOpen: this.mobileDrawerOpen,
        activePortfolioFilter: this.activePortfolioFilter
      })
    );

    const appHtml = this.ReactDOMServer.renderToStaticMarkup(vnode);
    const rootHtml = `<div id="root">${appHtml}</div>`;

    return DOMHelper.parseHTML(rootHtml);
  }
}

module.exports = TestContext;
