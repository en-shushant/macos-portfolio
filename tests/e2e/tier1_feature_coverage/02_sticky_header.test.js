const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const oracle = require('../harness/oracle');

describe('Tier 1 - Feature Coverage: Sticky Glassmorphic Header', () => {
  it('SH-01: renders brand lockup with squircle logo badge and corporate text hierarchy', () => {
    const ctx = new TestContext();
    const dom = ctx.renderDOM();
    const logoLink = DOMHelper.assertExists(dom, '.brand-logo', 'Brand logo link must exist');
    assert.equal(DOMHelper.getAttr(logoLink, 'href'), '/', 'Brand logo must link to home page');

    const logoImg = DOMHelper.assertExists(logoLink, 'img', 'Brand logo must contain image element');
    const imgSrc = DOMHelper.getAttr(logoImg, 'src');
    assert.ok(
      imgSrc.includes('logo-icon.png') || imgSrc.includes('logo'),
      `Logo image src must point to squircle logo asset, got "${imgSrc}"`
    );

    const logoText = DOMHelper.getText(logoLink);
    assert.ok(logoText.includes('Vision Core'), 'Logo text must contain "Vision Core"');
    assert.ok(logoText.toUpperCase().includes('CONSULTING'), 'Logo text must contain "CONSULTING"');
  });

  it('SH-02: renders all primary desktop navigation links with correct href destinations', () => {
    const ctx = new TestContext();
    const dom = ctx.renderDOM();
    const navItems = oracle.getNavItems();
    const navLinks = DOMHelper.assertCountAtLeast(dom, '.desktop-nav .nav-link', navItems.length);

    for (const item of navItems) {
      const match = Array.from(navLinks).find(el => DOMHelper.getText(el).includes(item.label));
      assert.ok(match, `Navigation must contain link for "${item.label}"`);
      assert.equal(
        DOMHelper.getAttr(match, 'href'),
        item.to,
        `Nav link for "${item.label}" must point to "${item.to}"`
      );
    }
  });

  it('SH-03: renders prominent primary Call To Action button pointing to contact page', () => {
    const ctx = new TestContext();
    const dom = ctx.renderDOM();
    const cta = DOMHelper.assertExists(dom, '.header-cta', 'Primary header CTA button must exist');
    assert.equal(DOMHelper.getAttr(cta, 'href'), '/contact', 'Header CTA button must route to /contact');
    const ctaText = DOMHelper.getText(cta);
    assert.ok(
      ctaText.includes('Work with us') || ctaText.includes('Partner') || ctaText.includes('Contact'),
      `Header CTA text should be actionable, got: "${ctaText}"`
    );
  });

  it('SH-04: highlights active route with underline indicator', () => {
    const ctx = new TestContext();
    ctx.navigate('/about');
    const dom = ctx.renderDOM();

    const aboutLink = Array.from(dom.querySelectorAll('.desktop-nav .nav-link')).find(el =>
      DOMHelper.getText(el).includes('About')
    );
    assert.ok(aboutLink, 'About navigation link must exist');
    const indicator = aboutLink.querySelector('.nav-indicator');
    assert.ok(indicator, 'Nav link must contain active indicator bar');
    const indicatorClasses = DOMHelper.getAttr(indicator, 'class') || '';
    assert.ok(
      indicatorClasses.includes('scale-x-100'),
      'Active route nav indicator must have scale-x-100 expanded class'
    );
  });

  it('SH-05: provides responsive mobile drawer toggle button with accessibility labels', () => {
    const ctx = new TestContext();
    ctx.setViewport('mobile');
    const dom = ctx.renderDOM();

    const toggleBtn = DOMHelper.assertExists(dom, '.mobile-drawer-toggle', 'Mobile drawer toggle button must exist');
    const ariaLabel = DOMHelper.getAttr(toggleBtn, 'aria-label');
    assert.ok(
      ariaLabel && ariaLabel.toLowerCase().includes('navigation'),
      `Mobile drawer toggle button must have descriptive aria-label, got "${ariaLabel}"`
    );
  });
});
