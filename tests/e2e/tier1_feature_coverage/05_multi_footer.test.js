const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const oracle = require('../harness/oracle');

describe('Tier 1 - Feature Coverage: Multi-Column Dark Footer', () => {
  const ctx = new TestContext();
  const dom = ctx.renderDOM();
  const site = oracle.getSiteInfo();

  it('MF-01: renders upper consultation enquiry ribbon with dual CTAs', () => {
    const ribbon = DOMHelper.assertExists(dom, '.footer-ribbon', 'Upper footer ribbon must exist');
    const title = DOMHelper.assertExists(ribbon, '.ribbon-title');
    assert.ok(
      DOMHelper.getText(title).includes('Have a project or training need?'),
      'Ribbon title must prompt prospective clients and learners'
    );
    const ctaPrimary = DOMHelper.assertExists(ribbon, '.ribbon-cta-primary');
    assert.equal(DOMHelper.getAttr(ctaPrimary, 'href'), '/contact');
    const ctaSecondary = DOMHelper.assertExists(ribbon, '.ribbon-cta-secondary');
    assert.equal(DOMHelper.getAttr(ctaSecondary, 'href'), '/training');
  });

  it('MF-02: renders 4-column information catalog grid (Brand, Quick Links, Services, Contact)', () => {
    const catalog = DOMHelper.assertExists(dom, '.footer-catalog', 'Footer catalog container must exist');
    DOMHelper.assertExists(catalog, '.footer-col-brand', 'Brand column must exist');
    DOMHelper.assertExists(catalog, '.footer-col-quicklinks', 'Quick links column must exist');
    DOMHelper.assertExists(catalog, '.footer-col-services', 'Services column must exist');
    DOMHelper.assertExists(catalog, '.footer-col-contact', 'Contact column must exist');
  });

  it('MF-03: renders verified corporate registration and office address in footer', () => {
    const brandCol = DOMHelper.assertExists(dom, '.footer-col-brand');
    const addressText = DOMHelper.getText(brandCol);
    assert.ok(
      addressText.includes('Pokhara') && addressText.includes('Kaski'),
      `Footer brand column must state registered Pokhara address, got: "${addressText}"`
    );
  });

  it('MF-04: renders legal copyright notice, current year, and regulatory mentions', () => {
    const copyrightBar = DOMHelper.assertExists(dom, '.footer-copyright-bar', 'Copyright bar must exist');
    const text = DOMHelper.getText(copyrightBar);
    const currentYear = new Date().getFullYear().toString();
    assert.ok(text.includes(currentYear), `Copyright notice must include current year ${currentYear}`);
    assert.ok(text.includes(site.companyName), `Copyright notice must state company name ${site.companyName}`);
    assert.ok(
      text.includes('Company Registrar') || text.includes('IRD'),
      'Copyright bar must reference official regulatory authorities'
    );
  });

  it('MF-05: provides accessible back-to-top button with interactive top anchor', () => {
    const backToTop = DOMHelper.assertExists(dom, '.back-to-top-btn', 'Back to top button must exist');
    const ariaLabel = DOMHelper.getAttr(backToTop, 'aria-label');
    assert.ok(
      ariaLabel && ariaLabel.toLowerCase().includes('top'),
      `Back to top button must have aria-label, got: "${ariaLabel}"`
    );
  });
});
