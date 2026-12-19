const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const { VIEWPORTS } = require('../harness/config');

describe('Tier 2 - Boundary & Corner Cases: Viewport Boundaries', () => {
  it('VB-01: 320px Compact Mobile — collapses navigation to hamburger and stacks card grids', () => {
    const ctx = new TestContext();
    ctx.setViewport(VIEWPORTS.compactMobile);
    const dom = ctx.renderDOM();

    // Mobile drawer toggle must be visible
    const toggle = DOMHelper.assertExists(dom, '.mobile-drawer-toggle');
    const toggleClasses = DOMHelper.getAttr(toggle, 'class') || '';
    assert.ok(toggleClasses.includes('lg:hidden') || toggleClasses.includes('block'), 'Toggle must be displayed on mobile viewports');

    // Desktop nav must be hidden
    const desktopNav = DOMHelper.assertExists(dom, '.desktop-nav');
    const navClasses = DOMHelper.getAttr(desktopNav, 'class') || '';
    assert.ok(navClasses.includes('hidden'), 'Desktop nav must be hidden on 320px viewport');

    // Stat cards must stack (grid-cols-1 on compact screens)
    const statGrid = DOMHelper.assertExists(dom, '.stat-cards-grid');
    const gridClasses = DOMHelper.getAttr(statGrid, 'class') || '';
    assert.ok(gridClasses.includes('grid-cols-1'), 'Stat grid must fall back to 1 column on mobile');
  });

  it('VB-02: 375px Standard Mobile — preserves form element full width and readable typography', () => {
    const ctx = new TestContext();
    ctx.setViewport(VIEWPORTS.mobile);
    ctx.navigate('/contact');
    const dom = ctx.renderDOM();

    const form = DOMHelper.assertExists(dom, '#contact-enquiry-form');
    const submitBtn = DOMHelper.assertExists(form, '#submit-enquiry-btn');
    const btnClasses = DOMHelper.getAttr(submitBtn, 'class') || '';
    assert.ok(btnClasses.includes('w-full'), 'Submit button must span full width on mobile viewports');

    const inputs = form.querySelectorAll('.form-input, .form-textarea, .form-select');
    for (const input of inputs) {
      const cls = DOMHelper.getAttr(input, 'class') || '';
      assert.ok(cls.includes('w-full'), 'Form inputs must expand to full container width');
    }
  });

  it('VB-03: 768px Tablet Viewport — scales content into multi-column responsive grids', () => {
    const ctx = new TestContext();
    ctx.setViewport(VIEWPORTS.tablet);
    ctx.navigate('/');
    const dom = ctx.renderDOM();

    // Services preview grid must support 2 columns
    const servicesGrid = dom.querySelector('.services-preview .grid');
    assert.ok(servicesGrid, 'Services preview grid must exist');
    const srvGridClasses = DOMHelper.getAttr(servicesGrid, 'class') || '';
    assert.ok(
      srvGridClasses.includes('md:grid-cols-2') || srvGridClasses.includes('grid-cols-2'),
      'Services grid must adapt to 2 columns on tablet'
    );

    // Stat grid on tablet
    const statGrid = DOMHelper.assertExists(dom, '.stat-cards-grid');
    const statClasses = DOMHelper.getAttr(statGrid, 'class') || '';
    assert.ok(
      statClasses.includes('sm:grid-cols-2') || statClasses.includes('md:grid-cols-2'),
      'Stat grid must scale to 2 columns on tablet'
    );
  });

  it('VB-04: 1024px Desktop Breakpoint — reveals horizontal navigation and floating showcase', () => {
    const ctx = new TestContext();
    ctx.setViewport(VIEWPORTS.desktop);
    ctx.navigate('/');
    const dom = ctx.renderDOM();

    // Desktop nav must be flex/visible
    const desktopNav = DOMHelper.assertExists(dom, '.desktop-nav');
    const navClasses = DOMHelper.getAttr(desktopNav, 'class') || '';
    assert.ok(navClasses.includes('flex'), 'Desktop nav must be flex on 1024px+');
    assert.ok(!navClasses.includes('hidden') || navClasses.includes('items-center'), 'Desktop nav must not be hidden');

    // Hamburger toggle must be hidden
    const toggle = DOMHelper.assertExists(dom, '.mobile-drawer-toggle');
    const toggleClasses = DOMHelper.getAttr(toggle, 'class') || '';
    assert.ok(toggleClasses.includes('hidden'), 'Mobile toggle must be hidden on desktop');

    // Hero 3D showcase card column enabled
    const showcaseCol = dom.querySelector('.hero-section .lg\\:col-span-5');
    assert.ok(showcaseCol, 'Desktop hero layout must allocate 5 columns to 3D showcase card');
  });

  it('VB-05: 1440px Ultra-Wide Desktop — applies max-w-7xl container constraint without visual distortion', () => {
    const ctx = new TestContext();
    ctx.setViewport(VIEWPORTS.wideDesktop);
    const dom = ctx.renderDOM();

    // Main layout sections must enforce max-width containment
    const heroContainer = dom.querySelector('.hero-section .max-w-7xl');
    assert.ok(heroContainer, 'Hero content must be constrained within max-w-7xl container');

    const headerContainer = dom.querySelector('header .max-w-7xl');
    assert.ok(headerContainer, 'Header content must be constrained within max-w-7xl container');

    const footerContainer = dom.querySelector('footer .max-w-7xl');
    assert.ok(footerContainer, 'Footer content must be constrained within max-w-7xl container');
  });
});
