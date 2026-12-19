const fs = require('node:fs');
const path = require('node:path');
const { transform } = require('sucrase');
const { REBUILD_DIR, validateTargetDir } = require('./config');

const RFC_5322_EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

let cachedValidator = null;
let cachedTarget = null;

function loadContactValidator(targetDir = REBUILD_DIR) {
  if (cachedValidator && cachedTarget === targetDir) {
    return cachedValidator;
  }

  validateTargetDir(targetDir);
  const contactFile = path.join(targetDir, 'src/pages/Contact.tsx');
  if (!fs.existsSync(contactFile)) {
    throw new Error(`[FormSimulator Error] Contact.tsx not found at: ${contactFile}`);
  }

  const raw = fs.readFileSync(contactFile, 'utf8');
  const { code } = transform(raw, { transforms: ['typescript', 'imports', 'jsx'] });
  const mod = { exports: {} };

  const nodeModulesDir = path.join(targetDir, 'node_modules');
  const customReq = (id) => {
    if (id === 'react') return require(path.join(nodeModulesDir, 'react'));
    if (id === 'react-router-dom') return require(path.join(nodeModulesDir, 'react-router-dom/dist/index.js'));
    if (id === 'lucide-react') return require(path.join(nodeModulesDir, 'lucide-react'));
    if (id.includes('vccContent')) {
      const contentPath = path.join(targetDir, 'src/data/vccContent.ts');
      const contentRaw = fs.readFileSync(contentPath, 'utf8');
      const { code: cCode } = transform(contentRaw, { transforms: ['typescript', 'imports'] });
      const cMod = { exports: {} };
      new Function('module', 'exports', cCode)(cMod, cMod.exports);
      return cMod.exports;
    }
    return {};
  };

  new Function('module', 'exports', 'require', '__filename', '__dirname', code)(
    mod,
    mod.exports,
    customReq,
    contactFile,
    path.dirname(contactFile)
  );

  if (typeof mod.exports.validateContactForm === 'function') {
    cachedValidator = mod.exports.validateContactForm;
  } else {
    throw new Error(`[FormSimulator Error] validateContactForm not exported from ${contactFile}`);
  }

  cachedTarget = targetDir;
  return cachedValidator;
}

function ContactFormSimulator(initialData = {}, targetDir = null) {
  this.targetDir = targetDir || process.env.VCC_TARGET_DIR || REBUILD_DIR;
  this.validateFn = loadContactValidator(this.targetDir);

  this.state = {
    values: {
      fullName: initialData.fullName || '',
      email: initialData.email || '',
      phone: initialData.phone || '',
      organization: initialData.organization || '',
      service: initialData.service || 'management-consulting',
      subject: initialData.subject || '',
      message: initialData.message || ''
    },
    errors: {},
    status: 'idle',
    submissionHistory: []
  };
}

ContactFormSimulator.prototype.setInput = function(field, value) {
  this.state.values[field] = value;
  if (this.state.errors[field]) {
    delete this.state.errors[field];
  }
  return this;
};

ContactFormSimulator.prototype.validate = function() {
  const result = this.validateFn(this.state.values);
  this.state.errors = result.fieldErrors || {};
  return result.valid;
};

ContactFormSimulator.prototype.submit = async function(simulateServerLatencyMs = 0) {
  const isValid = this.validate();
  if (!isValid) {
    this.state.status = 'error';
    return { success: false, errors: this.state.errors, status: this.state.status };
  }

  this.state.status = 'submitting';
  if (simulateServerLatencyMs > 0) {
    await new Promise(resolve => setTimeout(resolve, simulateServerLatencyMs));
  }

  this.state.status = 'success';
  this.state.submissionHistory.push({
    timestamp: new Date().toISOString(),
    payload: { ...this.state.values }
  });

  return {
    success: true,
    status: this.state.status,
    message: 'Message received. Thank you — we will be in touch within one business day.'
  };
};

ContactFormSimulator.prototype.generateMailtoFallback = function() {
  const recipient = 'info@visioncore.com.np';
  const { fullName, email, phone, service, subject, message } = this.state.values;
  const resolvedSubject = subject || `Enquiry from ${fullName || 'Website Visitor'}`;
  const body = [
    `Name: ${fullName}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : '',
    service ? `Service: ${service}` : '',
    '',
    `Message:`,
    message
  ].filter(line => line !== '').join('\n');

  return `mailto:${recipient}?subject=${encodeURIComponent(resolvedSubject)}&body=${encodeURIComponent(body)}`;
};

module.exports = {
  RFC_5322_EMAIL_REGEX,
  ContactFormSimulator
};
