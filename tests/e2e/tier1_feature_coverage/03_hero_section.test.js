const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const oracle = require('../harness/oracle');

describe('Tier 1 - Feature Coverage: Dark Aurora Hero Section', () => {
  const ctx = new TestContext();
  const dom = ctx.renderDOM();

  it('HS-01: implements dark aurora aesthetic with deep midnight canvas and mesh glows', () => {
    const hero = DOMHelper.assertExists(dom, '.hero-section', 'Hero section container must exist');
    const heroClasses = DOMHelper.getAttr(hero, 'class') || '';
    assert.ok(
      heroClasses.includes('bg-[#060f24]') || heroClasses.includes('bg-navy'),
      'Hero section must use deep midnight navy background'
    );
    DOMHelper.assertExists(hero, '.hero-aurora', 'Hero must include animated aurora glow layer');
    DOMHelper.assertExists(hero, '.hero-grid-lines', 'Hero must include technical grid pattern overlay');
  });

  it('HS-02: renders bold typographic hierarchy with two-tone gradient headline', () => {
    const titleEl = DOMHelper.assertExists(dom, '.hero-title', 'Main hero H1 title must exist');
    const titleText = DOMHelper.getText(titleEl);
    assert.ok(
      titleText.includes('From insight to impact'),
      `Hero title must include core value proposition "From insight to impact", got "${titleText}"`
    );
    const highlightEl = DOMHelper.assertExists(titleEl, '.hero-highlight', 'Title must feature gradient highlight span');
    const highlightClasses = DOMHelper.getAttr(highlightEl, 'class') || '';
    assert.ok(
      highlightClasses.includes('bg-clip-text') && highlightClasses.includes('text-transparent'),
      'Highlight span must use background gradient text clipping'
    );
  });

  it('HS-03: renders eyebrow pill badge with animated status ping dot', () => {
    const eyebrow = DOMHelper.assertExists(dom, '.eyebrow-badge', 'Hero eyebrow badge must exist');
    const text = DOMHelper.getText(eyebrow);
    assert.ok(
      text.includes('Consulting') && text.includes('Research') && text.includes('Technology'),
      `Eyebrow badge must list practice areas, got "${text}"`
    );
    const pulseDot = DOMHelper.assertExists(eyebrow, '.pulse-dot', 'Eyebrow must contain status ping dot');
    const dotClasses = DOMHelper.getAttr(pulseDot, 'class') || '';
    assert.ok(
      dotClasses.includes('animate-ping') || dotClasses.includes('rounded-full'),
      'Pulse dot must have circular ping animation classes'
    );
  });

  it('HS-04: provides dual CTA button group with primary shine sweep and secondary glass style', () => {
    const primaryCta = DOMHelper.assertExists(dom, '.hero-btn-primary', 'Primary hero CTA button must exist');
    assert.equal(DOMHelper.getAttr(primaryCta, 'href'), '/contact', 'Primary hero CTA must link to /contact');
    const primaryClasses = DOMHelper.getAttr(primaryCta, 'class') || '';
    assert.ok(
      primaryClasses.includes('home-btn-shine') || primaryClasses.includes('bg-[#2563eb]'),
      'Primary button must include button shine effect or azure styling'
    );

    const secondaryCta = DOMHelper.assertExists(dom, '.hero-btn-secondary', 'Secondary hero CTA button must exist');
    assert.equal(DOMHelper.getAttr(secondaryCta, 'href'), '/services', 'Secondary hero CTA must link to /services');
  });

  it('HS-05: showcases 3D perspective floating card with capability pill badges', () => {
    const card = DOMHelper.assertExists(dom, '.showcase-card', '3D showcase card must exist');
    const cardClasses = DOMHelper.getAttr(card, 'class') || '';
    assert.ok(
      cardClasses.includes('home-float') || cardClasses.includes('home-tilt') || cardClasses.includes('backdrop-blur'),
      'Showcase card must include floating/tilt micro-interactions or blur'
    );
    const pills = DOMHelper.assertCountAtLeast(card, '.showcase-pill', 3, 'Showcase card must contain at least 3 feature pills');
    const pillTexts = Array.from(pills).map(p => DOMHelper.getText(p));
    assert.ok(
      pillTexts.some(t => t.includes('Advisory') || t.includes('AI') || t.includes('Capacity')),
      'Showcase pills must highlight consulting capabilities'
    );
  });
});
