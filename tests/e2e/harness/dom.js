const assert = require('node:assert/strict');

// Clean local resolution without external machine paths
let JSDOM = null;
try {
  JSDOM = require('jsdom').JSDOM;
} catch (e) {
  JSDOM = null;
}

class DOMHelper {
  static parseHTML(htmlString, url = 'http://localhost:3000') {
    if (JSDOM) {
      const dom = new JSDOM(htmlString, {
        url,
        runScripts: 'outside-only',
        resources: 'usable'
      });
      return dom.window.document;
    }
    // Fallback minimal DOM representation if JSDOM not present
    return {
      _html: htmlString,
      querySelector: (selector) => DOMHelper.fallbackQuery(htmlString, selector),
      querySelectorAll: (selector) => DOMHelper.fallbackQueryAll(htmlString, selector)
    };
  }

  static fallbackQuery(html, selector) {
    const all = DOMHelper.fallbackQueryAll(html, selector);
    return all.length > 0 ? all[0] : null;
  }

  static fallbackQueryAll(html, selector) {
    const results = [];
    if (selector.startsWith('.')) {
      const cls = selector.slice(1);
      const re = new RegExp(`<([a-zA-Z0-9]+)[^>]*class=["'][^"']*\\b${cls}\\b[^"']*["'][^>]*>(.*?)<\\/\\1>`, 'gis');
      let m;
      while ((m = re.exec(html)) !== null) {
        results.push({
          tagName: m[1].toUpperCase(),
          outerHTML: m[0],
          innerHTML: m[2],
          textContent: m[2].replace(/<[^>]+>/g, '').trim(),
          getAttribute: (attr) => {
            const attrMatch = m[0].match(new RegExp(`${attr}=["']([^"']*)["']`, 'i'));
            return attrMatch ? attrMatch[1] : null;
          }
        });
      }
    } else if (selector.startsWith('#')) {
      const id = selector.slice(1);
      const re = new RegExp(`<([a-zA-Z0-9]+)[^>]*id=["']${id}["'][^>]*>(.*?)<\\/\\1>`, 'gis');
      let m = re.exec(html);
      if (m) {
        results.push({
          tagName: m[1].toUpperCase(),
          outerHTML: m[0],
          innerHTML: m[2],
          textContent: m[2].replace(/<[^>]+>/g, '').trim(),
          getAttribute: (attr) => {
            const attrMatch = m[0].match(new RegExp(`${attr}=["']([^"']*)["']`, 'i'));
            return attrMatch ? attrMatch[1] : null;
          }
        });
      }
    } else {
      const tag = selector.split('[')[0].toLowerCase();
      const re = new RegExp(`<${tag}\\b([^>]*)>(.*?)<\\/${tag}>|<${tag}\\b([^>]*)\\/>`, 'gis');
      let m;
      while ((m = re.exec(html)) !== null) {
        const fullTag = m[0];
        const content = m[2] || '';
        results.push({
          tagName: tag.toUpperCase(),
          outerHTML: fullTag,
          innerHTML: content,
          textContent: content.replace(/<[^>]+>/g, '').trim(),
          getAttribute: (attr) => {
            const attrMatch = fullTag.match(new RegExp(`${attr}=["']([^"']*)["']`, 'i'));
            return attrMatch ? attrMatch[1] : null;
          }
        });
      }
    }
    return results;
  }

  static getText(element) {
    if (!element) return '';
    return (element.textContent || '').trim();
  }

  static getAttr(element, attr) {
    if (!element) return null;
    if (typeof element.getAttribute === 'function') {
      return element.getAttribute(attr);
    }
    return element[attr] || null;
  }

  static hasClass(element, className) {
    if (!element) return false;
    const classes = DOMHelper.getAttr(element, 'class') || '';
    return classes.split(/\s+/).includes(className);
  }

  static assertExists(root, selector, message) {
    const el = root.querySelector(selector);
    assert.ok(el, message || `Expected element matching "${selector}" to exist`);
    return el;
  }

  static assertCountAtLeast(root, selector, minCount, message) {
    const els = root.querySelectorAll(selector);
    assert.ok(
      els.length >= minCount,
      message || `Expected at least ${minCount} elements matching "${selector}", but found ${els.length}`
    );
    return els;
  }

  static assertTextContains(root, selector, expectedSubstring, message) {
    const el = DOMHelper.assertExists(root, selector, message);
    const text = DOMHelper.getText(el);
    assert.ok(
      text.includes(expectedSubstring),
      message || `Expected element "${selector}" text to contain "${expectedSubstring}", got "${text}"`
    );
  }

  static assertAttrEquals(root, selector, attr, expectedValue, message) {
    const el = DOMHelper.assertExists(root, selector, message);
    const actual = DOMHelper.getAttr(el, attr);
    assert.equal(
      actual,
      expectedValue,
      message || `Expected attribute "${attr}" on "${selector}" to be "${expectedValue}", got "${actual}"`
    );
  }

  static assertAttrMatches(root, selector, attr, regex, message) {
    const el = DOMHelper.assertExists(root, selector, message);
    const actual = DOMHelper.getAttr(el, attr) || '';
    assert.match(
      actual,
      regex,
      message || `Expected attribute "${attr}" on "${selector}" to match ${regex}, got "${actual}"`
    );
  }
}

module.exports = DOMHelper;
