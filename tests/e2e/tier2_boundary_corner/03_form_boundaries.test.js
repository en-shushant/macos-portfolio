const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { ContactFormSimulator, RFC_5322_EMAIL_REGEX } = require('../harness/form_simulator');

describe('Tier 2 - Boundary & Corner Cases: Form Boundary Inputs', () => {
  it('FB-01: rejects submission with all empty fields and flags required inputs', async () => {
    const form = new ContactFormSimulator();
    const result = await form.submit();
    assert.equal(result.success, false, 'Empty form submission must fail');
    assert.equal(result.status, 'error');
    assert.ok(form.state.errors.fullName, 'Full name error must be present');
    assert.ok(form.state.errors.email, 'Email error must be present');
    assert.ok(form.state.errors.message, 'Message error must be present');
  });

  it('FB-02: rejects varied malformed email addresses per RFC 5322 specifications', async () => {
    const malformedEmails = [
      'plainaddress',
      '#@%^%#$@#$@#.com',
      '@missingusername.com',
      'user@.com',
      'user@com',
      'user name@example.com',
      'user@domain..com',
      '   ',
      'user@domain,com'
    ];

    for (const email of malformedEmails) {
      const form = new ContactFormSimulator({
        fullName: 'Test User',
        email,
        message: 'This is a valid test message with sufficient length.'
      });
      const result = await form.submit();
      assert.equal(
        result.success,
        false,
        `Email "${email}" should have been rejected as malformed`
      );
      assert.ok(
        form.state.errors.email,
        `Expected email error for malformed input "${email}"`
      );
    }
  });

  it('FB-03: rejects inputs below minimum boundary lengths', async () => {
    const form = new ContactFormSimulator({
      fullName: 'A', // < 2 characters
      email: 'valid.user@example.com',
      message: 'Short' // < 10 characters
    });
    const result = await form.submit();
    assert.equal(result.success, false, 'Under-length inputs must be rejected');
    assert.ok(form.state.errors.fullName, 'Expected error for 1-char full name');
    assert.ok(form.state.errors.message, 'Expected error for short message under 10 chars');
  });

  it('FB-04: safely accepts and processes extreme length inputs without buffer overflow', async () => {
    const longName = 'A'.repeat(300);
    const longMessage = 'Detailed institutional inquiry regarding strategic planning. '.repeat(150); // ~9000 chars

    const form = new ContactFormSimulator({
      fullName: longName,
      email: 'corporate.director@enterprise.com.np',
      message: longMessage
    });

    const result = await form.submit();
    assert.equal(result.success, true, 'Extreme length valid input should be accepted');
    assert.equal(result.status, 'success');
    assert.equal(form.state.submissionHistory.length, 1);
    assert.equal(form.state.submissionHistory[0].payload.message.length, longMessage.length);
  });

  it('FB-05: safely handles adversarial meta-characters, XSS probes, emojis, and Unicode Nepali strings', async () => {
    const adversarialPayload = {
      fullName: '<script>alert("xss")</script> भिजन कोर 🚀',
      email: 'security.auditor+test@domain-np.com',
      phone: '+977-9856065291 <img src=x onerror=alert(1)>',
      service: 'ai-emerging-tech',
      subject: 'Inquiry & "Quotes" \'Special\' <Chars>',
      message: 'Testing Unicode integrity: भिजन कोर कन्सल्टिङ्ग प्रा.लि. — special chars: & < > " \' \n\r\t and emojis 💼📊🔥'
    };

    const form = new ContactFormSimulator(adversarialPayload);
    const result = await form.submit();
    assert.equal(result.success, true, 'Adversarial inputs should be accepted safely by client form');
    assert.equal(result.status, 'success');

    // Verify mailto fallback correctly URI encodes meta-characters
    const mailto = form.generateMailtoFallback();
    assert.ok(mailto.startsWith('mailto:info@visioncore.com.np?'));
    assert.ok(!mailto.includes('<script>'), 'Mailto URI must escape angle brackets');
    assert.ok(mailto.includes(encodeURIComponent('भिजन कोर')), 'Mailto URI must encode Unicode strings');
  });
});
