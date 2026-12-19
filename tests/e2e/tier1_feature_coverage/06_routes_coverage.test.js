const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const oracle = require('../harness/oracle');

describe('Tier 1 - Feature Coverage: 9 Required Routes & Dynamic Subroutes', () => {
  it('RC-01: Home route (/) renders complete landing layout and marquee', () => {
    const ctx = new TestContext();
    ctx.navigate('/');
    const dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.hero-section', 'Home must render hero section');
    DOMHelper.assertExists(dom, '.stat-overlap-section', 'Home must render stat section');
    DOMHelper.assertExists(dom, '.trusted-marquee', 'Home must render trusted marquee');
    DOMHelper.assertExists(dom, '.services-preview', 'Home must render services preview');
  });

  it('RC-02: About Us route (/about) renders core values and 4-step methodology', () => {
    const ctx = new TestContext();
    ctx.navigate('/about');
    const dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.about-hero', 'About page must render hero');
    const valueCards = DOMHelper.assertCountAtLeast(dom, '.value-card', 6, 'About page must render 6 core values');
    const processCards = DOMHelper.assertCountAtLeast(dom, '.process-card', 4, 'About page must render 4 engagement steps');
  });

  it('RC-03: Teams route (/teams) renders executive leadership and specialist roster', () => {
    const ctx = new TestContext();
    ctx.navigate('/teams');
    const dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.teams-hero', 'Teams page must render hero');
    const members = DOMHelper.assertCountAtLeast(dom, '.team-member-card', 8, 'Teams page must render 8 team profiles');
    const names = Array.from(members).map(m => DOMHelper.getText(m.querySelector('.team-name')));
    assert.ok(names.some(n => n.includes('Rajesh Gurung') || n.includes('Rajesh')), 'Must include Dr. Rajesh Gurung');
    assert.ok(names.some(n => n.includes('Anita Sharma') || n.includes('Anita')), 'Must include Er. Anita Sharma');
  });

  it('RC-04: Services routes (/services and /services/:slug) render catalog and detail views', () => {
    const ctx = new TestContext();
    ctx.navigate('/services');
    let dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.services-catalog', 'Services page must render catalog');
    DOMHelper.assertCountAtLeast(dom, '.service-item-card', 7, 'Services page must list 7 service areas');

    // Test dynamic slug navigation
    ctx.navigate('/services/management-consulting');
    dom = ctx.renderDOM();
    const title = DOMHelper.assertExists(dom, '.service-title');
    assert.ok(DOMHelper.getText(title).includes('Management'), 'Detail page must render Management Consulting');
    DOMHelper.assertExists(dom, '.service-deliverables', 'Detail page must list deliverables');
  });

  it('RC-05: Portfolio route (/portfolio) renders case studies with interactive filter tags', () => {
    const ctx = new TestContext();
    ctx.navigate('/portfolio');
    const dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.portfolio-hero', 'Portfolio page must render hero');
    DOMHelper.assertCountAtLeast(dom, '.filter-tab', 5, 'Portfolio must render category filter tabs');
    DOMHelper.assertCountAtLeast(dom, '.case-study-card', 6, 'Portfolio must render 6 case studies');
  });

  it('RC-06: Training routes (/training and /training/:slug) render curriculum catalog and details', () => {
    const ctx = new TestContext();
    ctx.navigate('/training');
    let dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.training-catalog', 'Training page must render catalog');
    DOMHelper.assertCountAtLeast(dom, '.training-program-card', 4, 'Training catalog must show 4 programs');

    // Test dynamic slug navigation
    ctx.navigate('/training/ai-ml');
    dom = ctx.renderDOM();
    const title = DOMHelper.assertExists(dom, '.training-title');
    assert.ok(DOMHelper.getText(title).includes('AI/ML') || DOMHelper.getText(title).includes('AI'), 'Detail must show AI/ML training');
  });

  it('RC-07: Insights routes (/insights and /insights/:slug) render articles and reading views', () => {
    const ctx = new TestContext();
    ctx.navigate('/insights');
    let dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.insights-catalog', 'Insights page must render catalog');
    DOMHelper.assertCountAtLeast(dom, '.article-card', 5, 'Insights catalog must display articles');

    // Test dynamic slug navigation
    ctx.navigate('/insights/generative-ai-nepal-starting-points');
    dom = ctx.renderDOM();
    const title = DOMHelper.assertExists(dom, '.article-title');
    assert.ok(DOMHelper.getText(title).includes('Generative AI'), 'Article detail must render Generative AI article');
  });

  it('RC-08: Careers route (/careers) renders open positions and application triggers', () => {
    const ctx = new TestContext();
    ctx.navigate('/careers');
    const dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.careers-hero', 'Careers page must render hero');
    const roles = DOMHelper.assertCountAtLeast(dom, '.career-role-card', 3, 'Careers must display 3 open roles');
    for (const r of roles) {
      DOMHelper.assertExists(r, '.role-apply-btn', 'Every role card must feature an apply action');
    }
  });

  it('RC-09: Contact route (/contact) renders official contact card and validated enquiry form', () => {
    const ctx = new TestContext();
    ctx.navigate('/contact');
    const dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.contact-hero', 'Contact page must render hero');
    DOMHelper.assertExists(dom, '.contact-info-card', 'Contact page must render info card');
    DOMHelper.assertExists(dom, '#contact-enquiry-form', 'Contact page must render enquiry form');
    DOMHelper.assertExists(dom, '#fullName', 'Form must contain fullName field');
    DOMHelper.assertExists(dom, '#email', 'Form must contain email field');
    DOMHelper.assertExists(dom, '#message', 'Form must contain message field');
  });
});
