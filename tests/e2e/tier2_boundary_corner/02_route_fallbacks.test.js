const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');

describe('Tier 2 - Boundary & Corner Cases: Route Fallbacks & Deep Linking', () => {
  it('RF-01: handles invalid service slug gracefully with fallback and back button', () => {
    const ctx = new TestContext();
    const state = ctx.navigate('/services/non-existent-service-12345');
    assert.equal(state.valid, false, 'Invalid service slug must be marked invalid');
    const dom = ctx.renderDOM();
    const notFound = DOMHelper.assertExists(dom, '.not-found-container');
    const backBtn = DOMHelper.assertExists(notFound, '.back-services-btn');
    assert.equal(DOMHelper.getAttr(backBtn, 'href'), '/services');
  });

  it('RF-02: handles invalid training slug with recovery link', () => {
    const ctx = new TestContext();
    const state = ctx.navigate('/training/invalid-ai-course-999');
    assert.equal(state.valid, false, 'Invalid training slug must be marked invalid');
    const dom = ctx.renderDOM();
    const notFound = DOMHelper.assertExists(dom, '.not-found-container');
    const backBtn = DOMHelper.assertExists(notFound, '.back-training-btn');
    assert.equal(DOMHelper.getAttr(backBtn, 'href'), '/training');
  });

  it('RF-03: handles invalid insights slug with recovery link', () => {
    const ctx = new TestContext();
    const state = ctx.navigate('/insights/non-existent-article-slug');
    assert.equal(state.valid, false, 'Invalid insight slug must be marked invalid');
    const dom = ctx.renderDOM();
    const notFound = DOMHelper.assertExists(dom, '.not-found-container');
    const backBtn = DOMHelper.assertExists(notFound, '.back-insights-btn');
    assert.equal(DOMHelper.getAttr(backBtn, 'href'), '/insights');
  });

  it('RF-04: routes completely unknown top-level paths to 404 page with return home CTA', () => {
    const ctx = new TestContext();
    const state = ctx.navigate('/random-unknown-page-route');
    assert.equal(state.type, 'not_found');
    const dom = ctx.renderDOM();
    const notFoundPage = DOMHelper.assertExists(dom, '.not-found-page');
    DOMHelper.assertTextContains(notFoundPage, '.not-found-title', '404');
    const returnHome = DOMHelper.assertExists(notFoundPage, '.return-home-btn');
    assert.equal(DOMHelper.getAttr(returnHome, 'href'), '/');
  });

  it('RF-05: resolves routes case-insensitively and handles trailing slashes', () => {
    const ctx = new TestContext();
    const routesToTest = [
      { input: '/ABOUT/', expected: '/about' },
      { input: '/SERVICES/', expected: '/services' },
      { input: '/Contact/', expected: '/contact' }
    ];

    for (const { input, expected } of routesToTest) {
      const state = ctx.navigate(input);
      assert.equal(state.valid, true, `Route ${input} must resolve to valid route`);
      assert.equal(ctx.currentRoute, expected, `Route ${input} must normalize to ${expected}`);
    }
  });

  it('RF-06: deep direct linking retains complete layout shell (utility bar, header, and footer)', () => {
    const ctx = new TestContext();
    ctx.navigate('/services/management-consulting');
    const dom = ctx.renderDOM();

    DOMHelper.assertExists(dom, '.top-utility-bar', 'Deep linked page must render top utility bar');
    DOMHelper.assertExists(dom, 'header', 'Deep linked page must render sticky header');
    DOMHelper.assertExists(dom, 'footer', 'Deep linked page must render multi-column footer');
    DOMHelper.assertExists(dom, '.service-detail', 'Deep linked page must render requested service detail');
  });
});
