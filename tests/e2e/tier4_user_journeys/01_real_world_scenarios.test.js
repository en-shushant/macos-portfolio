const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const TestContext = require('../harness/context');
const DOMHelper = require('../harness/dom');
const { ContactFormSimulator } = require('../harness/form_simulator');
const { REBUILD_DIR } = require('../harness/config');

describe('Tier 4 - Real-World Application Scenarios: User Journeys', () => {
  it('RW-01: Prospective Enterprise Client Journey (Home -> Services -> Detail -> Contact Enquiry)', async () => {
    const ctx = new TestContext();

    // 1. Land on Home page and review hero and service highlights
    ctx.navigate('/');
    let dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.hero-section');
    DOMHelper.assertExists(dom, '.services-preview');

    // 2. Click through to full services catalog
    ctx.navigate('/services');
    dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.services-catalog');
    const mgtServiceCard = DOMHelper.assertExists(dom, '#service-management-consulting');

    // 3. Drill down into Service Detail page
    ctx.navigate('/services/management-consulting');
    dom = ctx.renderDOM();
    const serviceTitle = DOMHelper.assertExists(dom, '.service-title');
    assert.ok(DOMHelper.getText(serviceTitle).includes('Management & Institutional Consulting'));
    const workCta = DOMHelper.assertExists(dom, '.service-work-btn');
    assert.ok(DOMHelper.getAttr(workCta, 'href').includes('/contact'));

    // 4. Click CTA and navigate to Contact page
    ctx.navigate('/contact');
    dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '#contact-enquiry-form');

    // 5. Complete enquiry form with client details
    const form = new ContactFormSimulator({
      fullName: 'Bikram Thapa',
      email: 'bikram@nepal-development.org',
      phone: '+977-9856065291',
      service: 'management-consulting',
      subject: 'Organizational Strategy Consulting',
      message: 'We are seeking an institutional assessment and 5-year strategic planning roadmap.'
    });
    const result = await form.submit();
    assert.equal(result.success, true);
    assert.equal(result.status, 'success');
  });

  it('RW-02: Trainee Upskilling Journey (Home -> Training Programs -> AI Program -> Enroll)', async () => {
    const ctx = new TestContext();

    // 1. Land on Home and navigate to Training
    ctx.navigate('/');
    ctx.navigate('/training');
    let dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.training-catalog');

    // 2. Locate and view AI/ML program curriculum
    const aiCard = DOMHelper.assertExists(dom, '#training-ai-ml');
    assert.ok(DOMHelper.getText(aiCard).includes('AI/ML Training'));

    // 3. Drill down to AI/ML detail page
    ctx.navigate('/training/ai-ml');
    dom = ctx.renderDOM();
    const trainingTitle = DOMHelper.assertExists(dom, '.training-title');
    assert.ok(DOMHelper.getText(trainingTitle).includes('AI/ML Training'));
    const enquireBtn = DOMHelper.assertExists(dom, '.training-enquire-btn');
    assert.ok(DOMHelper.getAttr(enquireBtn, 'href').includes('/contact'));

    // 4. Submit training enrollment inquiry
    const form = new ContactFormSimulator({
      fullName: 'Anita Thapa',
      email: 'anita.engineer@techpokhara.com',
      service: 'ai-emerging-tech',
      subject: 'Enrollment inquiry for AI/ML Training',
      message: 'Requesting syllabus schedule, batch timing and certification details for AI/ML course.'
    });
    const result = await form.submit();
    assert.equal(result.success, true);
  });

  it('RW-03: Job Seeker Journey (Home -> About -> Careers -> Open Roles -> Apply)', async () => {
    const ctx = new TestContext();

    // 1. Visit About page to evaluate company culture
    ctx.navigate('/about');
    let dom = ctx.renderDOM();
    DOMHelper.assertExists(dom, '.about-values');

    // 2. Navigate to Careers page
    ctx.navigate('/careers');
    dom = ctx.renderDOM();
    const roleCards = DOMHelper.assertCountAtLeast(dom, '.career-role-card', 3);

    // 3. Select IT & Digital Solutions Specialist role
    const itRole = Array.from(roleCards).find(c => DOMHelper.getText(c).includes('IT & Digital'));
    assert.ok(itRole, 'IT & Digital role must be listed');

    // 4. Click Apply action
    const applyBtn = DOMHelper.assertExists(itRole, '.role-apply-btn');
    const href = DOMHelper.getAttr(applyBtn, 'href');
    assert.ok(href.includes('/contact'));

    // 5. Submit job application through validated portal
    const form = new ContactFormSimulator({
      fullName: 'Priya Adhikari',
      email: 'priya.adhikari@gmail.com',
      subject: 'Application for IT & Digital Solutions Specialist',
      message: 'Experienced fullstack engineer interested in building modern web platforms at Vision Core.'
    });
    const result = await form.submit();
    assert.equal(result.success, true);
  });

  it('RW-04: Institutional Partner / Investor Diligence Journey (Home -> Legal Check -> Teams -> Portfolio Verification)', () => {
    const ctx = new TestContext();

    // 1. Inspect corporate credentials on Home
    ctx.navigate('/');
    let dom = ctx.renderDOM();
    const utilityBar = DOMHelper.assertExists(dom, '.top-utility-bar');
    DOMHelper.assertTextContains(utilityBar, '.location-badge', 'Pokhara');

    // 2. Verify footer regulatory registrations
    const footer = DOMHelper.assertExists(dom, 'footer');
    const footerText = DOMHelper.getText(footer);
    assert.ok(footerText.includes('Company Registrar'));

    // 3. Inspect Leadership team and advisory network
    ctx.navigate('/teams');
    dom = ctx.renderDOM();
    const teamCards = DOMHelper.assertCountAtLeast(dom, '.team-member-card', 8);
    assert.ok(teamCards.length >= 8);

    // 4. Review institutional portfolio case studies
    ctx.navigate('/portfolio');
    dom = ctx.renderDOM();
    const caseCards = DOMHelper.assertCountAtLeast(dom, '.case-study-card', 6);
    const caseTitles = Array.from(caseCards).map(c => DOMHelper.getText(c.querySelector('.case-title')));
    assert.ok(caseTitles.some(t => t.includes('Strategic Plan') || t.includes('Organizational Review')));
    assert.ok(caseTitles.some(t => t.includes('Feasibility') || t.includes('Market')));
  });

  it('RW-05: Complete Production Build & Asset Delivery Validation', () => {
    const targetDir = process.env.VCC_TARGET_DIR || REBUILD_DIR;
    const targetDist = path.join(targetDir, 'dist');
    assert.ok(fs.existsSync(targetDist), `Target dist directory must exist at: ${targetDist}`);

    const htmlPath = path.join(targetDist, 'index.html');
    assert.ok(fs.existsSync(htmlPath), `dist/index.html must exist at: ${htmlPath}`);
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');

    // 1. Validate HTML head structure
    assert.ok(htmlContent.includes('<meta charset="UTF-8"') || htmlContent.includes('<meta charset="utf-8"'), 'Must have charset meta tag');
    assert.ok(htmlContent.includes('viewport'), 'Must have responsive viewport meta tag');
    assert.ok(htmlContent.includes('Vision Core'), 'Must have Vision Core in document title or content');
    assert.ok(htmlContent.includes('logo-icon.png') || htmlContent.includes('favicon'), 'Must link squircle favicon');

    // 2. Validate essential visual assets on disk
    const requiredAssets = [
      'logo-icon.png',
      'logo-white.png',
      'logo-full.png'
    ];
    for (const asset of requiredAssets) {
      const assetPath = path.join(targetDist, asset);
      if (fs.existsSync(assetPath)) {
        const stat = fs.statSync(assetPath);
        assert.ok(stat.size > 1000, `Asset ${asset} must be non-empty valid file`);
      }
    }

    // 3. Validate Dockerfile and Nginx SPA routing rules
    const nginxPath = path.join(targetDir, 'nginx.conf');
    assert.ok(fs.existsSync(nginxPath), `An Nginx SPA configuration file must exist at: ${nginxPath}`);
    const dockerfilePath = path.join(targetDir, 'Dockerfile');
    assert.ok(fs.existsSync(dockerfilePath), `A Dockerfile must exist at: ${dockerfilePath}`);

    const nginxConf = fs.readFileSync(nginxPath, 'utf8');
    assert.ok(nginxConf.includes('try_files'), 'Nginx configuration must contain try_files directive for SPA client routing');
    assert.ok(nginxConf.includes('gzip'), 'Nginx configuration must enable gzip compression');
  });
});
