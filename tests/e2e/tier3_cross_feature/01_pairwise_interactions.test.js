const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const { ContactFormSimulator } = require('../harness/form_simulator');

describe('Tier 3 - Cross-Feature Combinations: Pairwise Interactions', () => {
  it('PI-01: route change resets scroll position via <ScrollToTop /> contract', () => {
    const ctx = new TestContext();
    ctx.navigate('/');
    ctx.scrollTo(0, 1200);
    assert.equal(ctx.scrollY, 1200, 'Scroll position should be 1200 before navigation');

    // Navigate to another page
    ctx.navigate('/about');
    assert.equal(
      ctx.scrollY,
      0,
      'Navigation to /about must automatically reset scroll position to 0 via <ScrollToTop />'
    );
  });

  it('PI-02: mobile drawer navigation automatically closes sheet on route transition', () => {
    const ctx = new TestContext();
    ctx.setViewport('mobile');
    ctx.navigate('/');

    // User opens mobile drawer
    ctx.toggleMobileDrawer();
    assert.equal(ctx.mobileDrawerOpen, true, 'Drawer should be open');
    let dom = ctx.renderDOM();
    const drawer = DOMHelper.assertExists(dom, '.mobile-drawer');
    const drawerClasses = DOMHelper.getAttr(drawer, 'class') || '';
    assert.ok(drawerClasses.includes('translate-x-0') || drawerClasses.includes('block'), 'Drawer should be visible/opened when open');

    // User clicks a link in the drawer
    ctx.navigate('/services');
    assert.equal(
      ctx.mobileDrawerOpen,
      false,
      'Mobile drawer must auto-close upon navigating to /services'
    );
    dom = ctx.renderDOM();
    const closedDrawer = DOMHelper.assertExists(dom, '.mobile-drawer');
    const closedClasses = DOMHelper.getAttr(closedDrawer, 'class') || '';
    assert.ok(closedClasses.includes('translate-x-full') || closedClasses.includes('hidden'), 'Drawer must have closed transform/hidden after route transition');
  });

  it('PI-03: portfolio category filter interactively subsets rendered case study cards', () => {
    const ctx = new TestContext();
    ctx.navigate('/portfolio');

    // Default 'All' filter
    let dom = ctx.renderDOM();
    const initialCards = DOMHelper.assertCountAtLeast(dom, '.case-study-card', 6);
    const initialCount = initialCards.length;

    // Switch filter to 'Research'
    ctx.activePortfolioFilter = 'Research';
    dom = ctx.renderDOM();
    const filteredCards = dom.querySelectorAll('.case-study-card');
    assert.ok(
      filteredCards.length > 0 && filteredCards.length < initialCount,
      'Filtered card count should be a non-empty subset of all cards'
    );
    for (const card of filteredCards) {
      const category = DOMHelper.getAttr(card, 'data-category');
      assert.equal(category, 'Research', 'Rendered card must match active filter category');
    }
  });

  it('PI-04: contact form state machine transitions through idle -> submitting -> success', async () => {
    const form = new ContactFormSimulator({
      fullName: 'Rabi Ranabhat',
      email: 'rabi@visioncore.com.np',
      phone: '+977-9856065291',
      service: 'management-consulting',
      subject: 'Consulting Collaboration',
      message: 'We are seeking strategic management consulting for public sector institutional strengthening.'
    });

    assert.equal(form.state.status, 'idle', 'Form initial status must be idle');

    const submitPromise = form.submit(20);
    assert.equal(form.state.status, 'submitting', 'Form status during flight must be submitting');

    const result = await submitPromise;
    assert.equal(result.success, true);
    assert.equal(form.state.status, 'success', 'Form final status must be success');
    assert.ok(result.message.includes('within one business day'));
  });

  it('PI-05: contact form mailto fallback constructs valid encoded mailto URI', () => {
    const form = new ContactFormSimulator({
      fullName: 'Sunil Gurung',
      email: 'sunil@partner.org',
      phone: '+977-61-123456',
      service: 'ai-emerging-tech',
      subject: 'AI Training Workshop Request',
      message: 'Looking for a 3-day Generative AI training program for our engineering team in Pokhara.'
    });

    const mailto = form.generateMailtoFallback();
    assert.ok(mailto.startsWith('mailto:info@visioncore.com.np?'));
    assert.ok(mailto.includes('subject=' + encodeURIComponent('AI Training Workshop Request')));
    assert.ok(mailto.includes(encodeURIComponent('Sunil Gurung')));
    assert.ok(mailto.includes(encodeURIComponent('ai-emerging-tech')));
  });

  it('PI-06: sticky glassmorphic header applies compressed height and backdrop blur past scroll threshold', () => {
    const ctx = new TestContext();
    ctx.navigate('/');

    // At top of page (scrollY = 0)
    ctx.scrollTo(0, 0);
    assert.equal(ctx.isHeaderCompressed(), false);
    let dom = ctx.renderDOM();
    let header = DOMHelper.assertExists(dom, 'header');
    let classes = DOMHelper.getAttr(header, 'class') || '';
    assert.ok(classes.includes('md:h-24') || classes.includes('shadow-md'), 'Uncompressed header has md:h-24 or shadow-md');

    // Scrolled past 50px threshold (scrollY = 120)
    ctx.scrollTo(0, 120);
    assert.equal(ctx.isHeaderCompressed(), true);
    dom = ctx.renderDOM();
    header = DOMHelper.assertExists(dom, 'header');
    classes = DOMHelper.getAttr(header, 'class') || '';
    assert.ok(
      (classes.includes('backdrop-blur-xl') || classes.includes('backdrop-blur-md')) &&
      (classes.includes('shadow-2xl') || classes.includes('shadow-xl')),
      'Compressed header must have backdrop blur and shadow'
    );
  });
});
