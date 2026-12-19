const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const oracle = require('../harness/oracle');

describe('Tier 1 - Feature Coverage: Top Utility Bar', () => {
  const ctx = new TestContext();
  const dom = ctx.renderDOM();
  const site = oracle.getSiteInfo();

  it('UB-01: renders location badge with registered office address and pin icon', () => {
    const locationEl = DOMHelper.assertExists(dom, '.location-badge', 'Location badge element must exist');
    const locationText = DOMHelper.getText(locationEl);
    assert.ok(
      locationText.includes('Pokhara Metropolitan City–26, Kaski, Nepal') || locationText.includes('Pokhara'),
      `Location badge must mention Pokhara, got: "${locationText}"`
    );
    DOMHelper.assertExists(locationEl, '.lucide-map-pin', 'Location badge must include map pin icon');
  });

  it('UB-02: renders phone anchor with callable tel: URI scheme', () => {
    const phoneEl = DOMHelper.assertExists(dom, '.phone-link', 'Phone link anchor must exist');
    const href = DOMHelper.getAttr(phoneEl, 'href');
    assert.ok(
      href && href.startsWith('tel:'),
      `Phone link href must start with "tel:", got "${href}"`
    );
    assert.ok(
      href.includes(site.phone.replace(/[^0-9+]/g, '')) || href.includes('977'),
      `Phone link href must contain company phone digits, got "${href}"`
    );
  });

  it('UB-03: renders email anchor with valid mailto: URI scheme', () => {
    const emailEl = DOMHelper.assertExists(dom, '.email-link', 'Email link anchor must exist');
    const href = DOMHelper.getAttr(emailEl, 'href');
    assert.equal(
      href,
      `mailto:${site.email}`,
      `Email href must match mailto:${site.email}`
    );
    const text = DOMHelper.getText(emailEl);
    assert.ok(
      text.includes(site.email),
      `Email anchor text must display email address: ${site.email}`
    );
  });

  it('UB-04: renders external social links with security rel and blank target attributes', () => {
    const socials = ['linkedin', 'facebook', 'youtube'];
    for (const s of socials) {
      const socialEl = DOMHelper.assertExists(dom, `.social-${s}`, `Social link for ${s} must exist`);
      assert.equal(
        DOMHelper.getAttr(socialEl, 'target'),
        '_blank',
        `${s} link must open in new tab (target="_blank")`
      );
      const rel = DOMHelper.getAttr(socialEl, 'rel');
      assert.ok(
        rel && rel.includes('noopener') && rel.includes('noreferrer'),
        `${s} link must include rel="noopener noreferrer" for security`
      );
      assert.equal(
        DOMHelper.getAttr(socialEl, 'href'),
        site.socialLinks[s],
        `${s} href must match company social profile URL`
      );
    }
  });

  it('UB-05: implements dark navy styling, compact typography, and centered container layout', () => {
    const bar = DOMHelper.assertExists(dom, '.top-utility-bar', 'Top utility bar container must exist');
    const classes = DOMHelper.getAttr(bar, 'class') || '';
    assert.ok(
      classes.includes('bg-[#060f24]') || classes.includes('bg-slate') || classes.includes('bg-navy'),
      'Utility bar must use dark background tone matching corporate navy identity'
    );
    assert.ok(
      classes.includes('text-xs'),
      'Utility bar must use compact text-xs typography'
    );
    const container = bar.querySelector('.max-w-7xl');
    assert.ok(container, 'Utility bar inner content must be centered in max-w-7xl container');
  });
});
