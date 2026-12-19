// Tiny admin + content API for shushant.com.np. No dependencies, Node 18+.
'use strict'
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')

const PORT = Number(process.env.PORT || 8097)
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data')
const CONTENT_FILE = path.join(DATA_DIR, 'content.json')
const VERSIONS_DIR = path.join(DATA_DIR, 'versions')
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads')
const PASSWD_FILE = path.join(DATA_DIR, 'password.hash')
const MAX_VERSIONS = 40
const SESSION_MS = 7 * 24 * 3600 * 1000
const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || '').trim().toLowerCase()
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN || ''
const TG_CHAT = process.env.ADMIN_TELEGRAM_CHAT_ID || ''
const TG_BASE = process.env.TELEGRAM_API_BASE || 'https://api.telegram.org'
const SITE_URL = 'https://shushant.com.np'
const STATS_FILE = path.join(DATA_DIR, 'stats.json')

for (const d of [DATA_DIR, VERSIONS_DIR, UPLOADS_DIR]) fs.mkdirSync(d, { recursive: true, mode: 0o750 })
if (!fs.existsSync(CONTENT_FILE)) fs.copyFileSync(path.join(__dirname, 'default-content.json'), CONTENT_FILE)

// Older content files predate some sections; fill them from the defaults once
try {
  const cur = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'))
  if (!Array.isArray(cur.posts)) {
    cur.posts = JSON.parse(fs.readFileSync(path.join(__dirname, 'default-content.json'), 'utf8')).posts || []
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(cur, null, 2), { mode: 0o640 })
  }
} catch (e) { console.error('content migration skipped:', e.message) }

// One-time: add the rates block and the new built-in tools to existing content (never repeated, so removals stick)
try {
  const flag = path.join(DATA_DIR, '.migrated-tools-v1')
  if (!fs.existsSync(flag)) {
    const cur = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'))
    const have = new Set((cur.tools || []).map((t) => t.kind))
    const dflt = JSON.parse(fs.readFileSync(path.join(__dirname, 'default-content.json'), 'utf8'))
    if (!cur.rates) cur.rates = dflt.rates
    const extra = dflt.tools.filter((t) => t.kind !== 'embed' && t.kind !== 'text' && !have.has(t.kind))
    if (extra.length) {
      // keep your existing order, put the new tools right after the Date Converter
      const tools = [...(cur.tools || [])]
      const at = Math.max(0, tools.findIndex((t) => t.kind === 'date') + 1)
      tools.splice(at, 0, ...extra)
      cur.tools = tools
    }
    fs.copyFileSync(CONTENT_FILE, path.join(DATA_DIR, 'content.before-tools-migration.json'))
    fs.writeFileSync(CONTENT_FILE, JSON.stringify(cur, null, 2), { mode: 0o640 })
    fs.writeFileSync(flag, new Date().toISOString())
  }
} catch (e) { console.error('tools migration skipped:', e.message) }

// One-time (v2): add the later built-in tools to existing content, before any embedded-website tool
try {
  const flag2 = path.join(DATA_DIR, '.migrated-tools-v2')
  if (!fs.existsSync(flag2)) {
    const cur = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'))
    const have = new Set((cur.tools || []).map((t) => t.kind))
    const dflt = JSON.parse(fs.readFileSync(path.join(__dirname, 'default-content.json'), 'utf8'))
    const extra = dflt.tools.filter((t) => t.kind !== 'embed' && t.kind !== 'text' && !have.has(t.kind))
    if (extra.length) {
      const tools = [...(cur.tools || [])]
      const at = tools.findIndex((t) => t.kind === 'embed')
      tools.splice(at === -1 ? tools.length : at, 0, ...extra)
      cur.tools = tools
      fs.copyFileSync(CONTENT_FILE, path.join(DATA_DIR, 'content.before-tools-migration-v2.json'))
      fs.writeFileSync(CONTENT_FILE, JSON.stringify(cur, null, 2), { mode: 0o640 })
    }
    fs.writeFileSync(flag2, new Date().toISOString())
  }
} catch (e) { console.error('tools migration v2 skipped:', e.message) }

// ---------- helpers ----------
const sessions = new Map() // token -> expiry
const attempts = new Map() // ip -> { n, until }
let globalFails = { n: 0, until: 0 } // backstop in case the IP header is spoofed

const json = (res, code, body, extra = {}) => {
  const s = JSON.stringify(body)
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra })
  res.end(s)
}
const clientIp = (req) => String(req.headers['cf-connecting-ip'] || req.headers['x-real-ip'] || req.socket.remoteAddress)

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) { reject(Object.assign(new Error('Too large'), { code: 413 })); req.destroy() }
      else chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}
async function readJson(req, limit = 300_000) {
  try { return JSON.parse((await readBody(req, limit)) || '{}') }
  catch (e) { throw Object.assign(new Error(e.code === 413 ? 'Too large' : 'Invalid JSON'), { code: e.code === 413 ? 413 : 400 }) }
}

const parseCookies = (req) =>
  Object.fromEntries((req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).filter((p) => p[0]).map(([k, ...v]) => [k, v.join('=')]))

function isAuthed(req) {
  const t = parseCookies(req).sid
  const exp = t && sessions.get(t)
  if (!exp) return false
  if (exp < Date.now()) { sessions.delete(t); return false }
  return true
}

function checkPassword(pw) {
  if (!fs.existsSync(PASSWD_FILE)) return false
  const [salt, hash] = fs.readFileSync(PASSWD_FILE, 'utf8').trim().split(':')
  const got = crypto.scryptSync(String(pw), salt, 64)
  const want = Buffer.from(hash, 'hex')
  return got.length === want.length && crypto.timingSafeEqual(got, want)
}

function atomicWrite(file, data) {
  const tmp = file + '.' + process.pid + '.tmp'
  fs.writeFileSync(tmp, data, { mode: 0o640 })
  fs.renameSync(tmp, file)
}


// ---------- Telegram OTP ----------
const otpState = { hash: null, salt: null, expires: 0, tries: 0, lastSent: 0 }
const otpHour = { n: 0, until: 0 }
const ipOtp = new Map() // ip -> { n, until }

const otpHash = (code, salt) => crypto.scryptSync(String(code), salt, 32)

async function tgSend(text) {
  const r = await fetch(`${TG_BASE}/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TG_CHAT, text, parse_mode: 'HTML', disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  })
  if (!r.ok) throw new Error('Telegram HTTP ' + r.status)
}

const sameUser = (name) => {
  const a = Buffer.from(String(name || '').trim().toLowerCase())
  const b = Buffer.from(ADMIN_USERNAME)
  return a.length === b.length && b.length > 0 && crypto.timingSafeEqual(a, b)
}

// ---------- visit stats (no cookies, no raw IPs) ----------
let stats = { days: {} }
try { stats = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8')) } catch { /* first run */ }
let statsDirty = false
let uniqueSalt = { day: '', salt: '', seen: new Set() }
const BOT_RE = /bot|crawl|spider|slurp|headless|preview|facebookexternalhit|monitor|curl|wget/i
const hitLimit = new Map() // ip -> { n, until }

function recordHit(req, pagePath, referrer) {
  const day = new Date().toISOString().slice(0, 10)
  if (uniqueSalt.day !== day) uniqueSalt = { day, salt: crypto.randomBytes(8).toString('hex'), seen: new Set() }
  const d = (stats.days[day] ||= { views: 0, uniques: 0, refs: {}, paths: {} })
  d.views++
  const vid = crypto.createHash('sha256').update(uniqueSalt.salt + clientIp(req) + (req.headers['user-agent'] || '')).digest('hex').slice(0, 16)
  if (!uniqueSalt.seen.has(vid)) { uniqueSalt.seen.add(vid); d.uniques++ }
  const pp = pagePath.slice(0, 80)
  d.paths[pp] = (d.paths[pp] || 0) + 1
  let host = ''
  try { host = referrer ? new URL(referrer).hostname.replace(/^www\./, '') : '' } catch { /* ignore */ }
  if (host && host !== 'shushant.com.np') d.refs[host.slice(0, 60)] = (d.refs[host.slice(0, 60)] || 0) + 1
  statsDirty = true
}
setInterval(() => {
  if (!statsDirty) return
  statsDirty = false
  const keep = Object.keys(stats.days).sort().slice(-120)
  stats.days = Object.fromEntries(keep.map((k) => [k, stats.days[k]]))
  try { atomicWrite(STATS_FILE, JSON.stringify(stats)) } catch (e) { console.error('stats write failed', e.message) }
}, 30_000).unref()

// ---------- RSS ----------
const xml = (v) => String(v).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]))
function buildFeed() {
  const c = JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'))
  const posts = [...(c.posts || [])].sort((a, b) => b.date.localeCompare(a.date))
  const items = posts.slice(0, 50).map((x) => {
    const id = crypto.createHash('sha1').update(x.date + x.text).digest('hex').slice(0, 12)
    const title = x.text.length > 70 ? x.text.slice(0, 67).trimEnd() + '...' : x.text
    return `<item><title>${xml(title)}</title><link>${SITE_URL}/#microblog</link><guid isPermaLink="false">${id}</guid><pubDate>${new Date(x.date + 'T00:00:00Z').toUTCString()}</pubDate><description>${xml(x.text)}</description></item>`
  }).join('')
  const last = posts[0] ? new Date(posts[0].date + 'T00:00:00Z').toUTCString() : new Date().toUTCString()
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>Shushant Sigdel - microblog</title><link>${SITE_URL}/#microblog</link><atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml"/><description>Short notes from the hobby bench.</description><language>en</language><lastBuildDate>${last}</lastBuildDate>${items}</channel></rss>`
}


// ---------- cached public data feeds (IPO calendar, forex) ----------
const FEED_UA = 'shushant.com.np/1.0 (+https://shushant.com.np)'
const FEED_TTL = 3 * 3600 * 1000
function makeFeed(name, fetcher) {
  const file = path.join(DATA_DIR, name + '.json')
  let cur = null
  try { cur = JSON.parse(fs.readFileSync(file, 'utf8')) } catch { /* none yet */ }
  let inflight = null
  const refresh = () => {
    if (inflight) return inflight
    inflight = fetcher()
      .then((data) => { cur = { fetchedAt: Date.now(), data }; try { atomicWrite(file, JSON.stringify(cur)) } catch { /* ignore */ } return cur })
      .catch((e) => { console.error(name + ' refresh failed:', e.message); return cur })
      .finally(() => { inflight = null })
    return inflight
  }
  return {
    // fresh -> serve; stale -> serve now and refresh behind; nothing yet -> wait for the first fetch
    async get() {
      if (cur && Date.now() - cur.fetchedAt < FEED_TTL) return cur
      if (cur) { refresh(); return cur }
      return refresh()
    },
  }
}
const getJson = async (url, ua = FEED_UA) => {
  let lastErr
  for (let attempt = 0; attempt < 2; attempt++) { // one retry: some sources time out now and then
    try {
      const r = await fetch(url, { headers: { 'User-Agent': ua, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) })
      if (!r.ok) throw new Error('HTTP ' + r.status + ' from ' + new URL(url).host)
      return await r.json()
    } catch (e) { lastErr = e }
  }
  throw lastErr
}
const txt = (v) => (v == null ? '' : String(v).trim())
const numOrNull = (v) => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) ? n : null }
const NP = 'https://nepalipaisa.com'
const docUrl = (cn, fn) => (fn ? `${NP}/document?cn=${cn}&fn=${encodeURIComponent(fn)}` : '')
const page = async (ep) => (await getJson(`${NP}/api/${ep}?stockSymbol=&pageNo=1&itemsPerPage=100&pagePerDisplay=5`)).result?.data ?? []

const offeringsFeed = makeFeed('offerings', async () => {
  const [ipos, fpos, auctions, bonds, divs] = await Promise.all([page('GetIpos'), page('GetFpos'), page('GetAuctions'), page('GetBonds'), page('GetDividendRights')])
  const issue = (type, cn) => (x) => ({
    type, name: txt(x.companyName), symbol: txt(x.stockSymbol), sector: txt(x.sectorName), manager: txt(x.shareRegistrar),
    shareType: txt(x.shareType), price: numOrNull(x.pricePerUnit), units: numOrNull(x.units), amount: numOrNull(x.totalAmount),
    min: numOrNull(x.minUnits), max: numOrNull(x.maxUnits),
    open: txt(x.openingDateAD), close: txt(x.closingDateAD), ext: txt(x.extendedDateAD), openBS: txt(x.openingDateBS), closeBS: txt(x.closingDateBS),
    closeTime: txt(x.closingDateClosingTime), rating: txt(x.rating), doc: docUrl(cn, txt(x.fileName)),
  })
  const items = [
    ...ipos.map(issue('ipo', 'ipo')),
    ...fpos.map(issue('fpo', 'fpo')),
    ...bonds.map((x) => ({
      type: 'bond', name: txt(x.bondName || x.companyName), symbol: txt(x.bondSymbol), sector: txt(x.sectorName), manager: txt(x.issueManager),
      price: numOrNull(x.pricePerUnit), units: numOrNull(x.units), amount: numOrNull(x.totalAmount), coupon: numOrNull(x.couponRate), maturity: txt(x.maturityDateAD),
      open: txt(x.openingDateAD), close: txt(x.closingDateAD), ext: txt(x.extendedDateAD), openBS: txt(x.openingDateBS), closeBS: txt(x.closingDateBS), doc: docUrl('bond', txt(x.fileName)),
    })),
    ...auctions.map((x) => ({
      type: 'auction', name: txt(x.companyName), symbol: txt(x.stockSymbol), sector: txt(x.sectorName), manager: txt(x.issueManager), shareType: txt(x.shareType),
      units: numOrNull(x.units), open: txt(x.openingDateAD), close: txt(x.closingDateAD), ext: txt(x.extendedDateAD), openBS: txt(x.openingDateBS), closeBS: txt(x.closingDateBS),
      bidOpen: txt(x.bidOpeningDateAD), cutOff: numOrNull(x.cutOffPrice), closingPrice: numOrNull(x.closingPrice), doc: docUrl('auction', txt(x.fileName)),
    })),
    ...divs.map((x) => ({
      type: 'dividend', name: txt(x.companyName), symbol: txt(x.stockSymbol), fy: txt(x.fiscalYearBS),
      cash: numOrNull(x.cash), bonus: numOrNull(x.bonus), total: numOrNull(x.totalDividend), bookClose: txt(x.bookClosureDateAD), bookCloseBS: txt(x.bookClosureDateBS),
      right: txt(x.rightShare), rightBookClose: txt(x.rightBookCloseDateAD),
    })),
  ].filter((x) => x.name)
  const ago = (d) => new Date(Date.now() - d * 86400000).toISOString().slice(0, 10)
  const keepIssue = ago(400), keepDiv = ago(200)
  return items.filter((x) => (x.type === 'dividend' ? !(x.bookClose && x.bookClose < keepDiv && (!x.rightBookClose || x.rightBookClose < keepDiv)) : (x.ext || x.close || x.open) >= keepIssue))
})

const forexFeed = makeFeed('forex', async () => {
  const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(d)
  const to = new Date(), from = new Date(Date.now() - 8 * 86400000)
  // NRB's firewall rejects some User-Agent strings; this plain, honest one is accepted
  const j = await getJson(`https://www.nrb.org.np/api/forex/v1/rates?page=1&per_page=10&from=${day(from)}&to=${day(to)}`, 'shushant-site/1.0')
  const days = j.data?.payload ?? []
  const latest = days.sort((a, b) => String(b.date).localeCompare(String(a.date)))[0]
  if (!latest) throw new Error('no forex rows')
  return {
    date: latest.date,
    rates: latest.rates.map((r) => ({ code: r.currency.iso3, name: r.currency.name, unit: Number(r.currency.unit) || 1, buy: numOrNull(r.buy), sell: numOrNull(r.sell) })).filter((r) => r.buy && r.sell),
  }
})

// ---------- validation ----------
const TOOL_KINDS = ['date', 'address', 'calendar', 'numconv', 'emi', 'sip', 'age', 'words', 'vat', 'tax', 'ipo', 'forex', 'unicode', 'preeti', 'keyboard', 'fancy', 'tts', 'stt', 'dividend', 'wavg', 'loans', 'nepse', 'gpa', 'planner', 'land', 'swift', 'embed', 'text']
const DEFAULT_CONTENT = JSON.parse(fs.readFileSync(path.join(__dirname, 'default-content.json'), 'utf8'))
const num = (v, min, max, name) => {
  const n = typeof v === 'string' && v.trim() !== '' ? Number(v) : v
  if (typeof n !== 'number' || !Number.isFinite(n)) throw new Error(name + ' must be a number')
  if (n < min || n > max) throw new Error(name + ' must be between ' + min + ' and ' + max)
  return n
}
function validateSlabs(v, name) {
  const arr = list(v, 10, name)
  if (arr.length < 2) throw new Error(name + ' needs at least two bands')
  let prev = 0
  return arr.map((s, i) => {
    const last = i === arr.length - 1
    let upTo = s.upTo
    if (last) {
      if (upTo !== null && upTo !== '' && upTo !== undefined) throw new Error(name + ': the last band must have no upper limit')
      upTo = null
    } else {
      upTo = num(upTo, 1, 1e10, name + ' band ' + (i + 1) + ' upper limit')
      if (upTo <= prev) throw new Error(name + ': upper limits must increase (band ' + (i + 1) + ')')
      prev = upTo
    }
    return { upTo, rate: num(s.rate, 0, 100, name + ' band ' + (i + 1) + ' rate') }
  })
}
function validateRates(r) {
  const src = r ?? DEFAULT_CONTENT.rates   // missing on older content: fall back to the defaults
  return {
    updated: str(src.updated ?? '', 10, 'Rates date'),
    vatPercent: num(src.vatPercent, 0, 100, 'VAT percent'),
    taxSingle: validateSlabs(src.taxSingle, 'Single tax bands'),
    taxCouple: validateSlabs(src.taxCouple, 'Couple tax bands'),
  }
}

const str = (v, max, name) => {
  if (typeof v !== 'string') throw new Error(name + ' must be text')
  if (v.length > max) throw new Error(name + ' is too long (max ' + max + ')')
  return v.trim()
}
const url = (v, name, { allowEmpty = true, allowMail = false } = {}) => {
  const s = str(v, 500, name)
  if (!s) { if (allowEmpty) return s; throw new Error(name + ' is required') }
  if (s.startsWith('/') && !s.startsWith('//')) return s
  if (/^https?:\/\//i.test(s)) { try { new URL(s); return s } catch { /* fallthrough */ } }
  if (allowMail && /^mailto:[^\s]+$/i.test(s)) return s
  throw new Error(name + ' must be a full http(s) link')
}
const list = (v, max, name) => {
  if (!Array.isArray(v)) throw new Error(name + ' must be a list')
  if (v.length > max) throw new Error('Too many items in ' + name + ' (max ' + max + ')')
  return v
}

function validate(c) {
  if (!c || typeof c !== 'object') throw new Error('Content must be an object')
  const h = c.hero || {}
  const out = {
    hero: {
      greeting: str(h.greeting ?? '', 20, 'Greeting'),
      paragraphs: list(h.paragraphs, 10, 'Bio paragraphs').map((p, i) => str(p, 1200, 'Bio paragraph ' + (i + 1))).filter(Boolean),
      portrait: url(h.portrait ?? '', 'Portrait'),
      caption: str(h.caption ?? '', 80, 'Caption'),
    },
    projects: list(c.projects, 40, 'Projects').map((p, i) => ({
      category: str(p.category ?? '', 30, 'Project ' + (i + 1) + ' category'),
      title: str(p.title ?? '', 100, 'Project ' + (i + 1) + ' title'),
      desc: str(p.desc ?? '', 400, 'Project ' + (i + 1) + ' description'),
      tags: str(p.tags ?? '', 120, 'Project ' + (i + 1) + ' tags'),
      link: url(p.link ?? '', 'Project ' + (i + 1) + ' link'),
      story: str(p.story ?? '', 3000, 'Project ' + (i + 1) + ' story'),
    })),
    tools: list(c.tools, 20, 'Tools').map((t, i) => {
      const kind = TOOL_KINDS.includes(t.kind) ? t.kind : 'text'
      return {
        name: str(t.name ?? '', 60, 'Tool ' + (i + 1) + ' name'),
        desc: str(t.desc ?? '', 300, 'Tool ' + (i + 1) + ' description'),
        kind,
        embed: kind === 'embed' ? url(t.embed ?? '', 'Tool ' + (i + 1) + ' embed link', { allowEmpty: false }) : '',
      }
    }),
    skills: list(c.skills, 20, 'Skills').map((s, i) => ({
      name: str(s.name ?? '', 60, 'Skill group ' + (i + 1) + ' name'),
      desc: str(s.desc ?? '', 300, 'Skill group ' + (i + 1) + ' list'),
    })),
    contact: { email: str(c.contact?.email ?? '', 120, 'Email') },
    portfolioLinks: list(c.portfolioLinks, 20, 'Portfolio links').map((l, i) => ({
      label: str(l.label ?? '', 40, 'Portfolio link ' + (i + 1) + ' label'),
      url: url(l.url ?? '', 'Portfolio link ' + (i + 1) + ' url', { allowEmpty: false }),
    })),
    socialLinks: list(c.socialLinks, 20, 'Social links').map((l, i) => ({
      label: str(l.label ?? '', 40, 'Social link ' + (i + 1) + ' label'),
      url: url(l.url ?? '', 'Social link ' + (i + 1) + ' url', { allowEmpty: false }),
    })),
    posts: list(c.posts ?? [], 300, 'Microblog posts').map((x, i) => {
      const date = str(x.date ?? '', 10, 'Post ' + (i + 1) + ' date')
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new Error('Post ' + (i + 1) + ' needs a valid date')
      const text = str(x.text ?? '', 500, 'Post ' + (i + 1) + ' text')
      if (!text) throw new Error('Post ' + (i + 1) + ' is empty')
      return { date, text }
    }),
    rates: validateRates(c.rates),
    footerNote: str(c.footerNote ?? '', 200, 'Footer note'),
  }
  if (out.contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.contact.email)) throw new Error('Email does not look valid')
  if (out.projects.some((p) => !p.title)) throw new Error('Every project needs a title')
  if (out.tools.some((t) => !t.name)) throw new Error('Every tool needs a name')
  if (out.skills.some((s) => !s.name)) throw new Error('Every skill group needs a name')
  return out
}

// ---------- versions ----------
function snapshot() {
  const id = new Date().toISOString().replace(/[:.]/g, '-')
  fs.copyFileSync(CONTENT_FILE, path.join(VERSIONS_DIR, id + '.json'))
  const all = fs.readdirSync(VERSIONS_DIR).filter((f) => f.endsWith('.json')).sort()
  for (const f of all.slice(0, Math.max(0, all.length - MAX_VERSIONS))) fs.unlinkSync(path.join(VERSIONS_DIR, f))
}
const listVersions = () =>
  fs.readdirSync(VERSIONS_DIR).filter((f) => f.endsWith('.json')).sort().reverse().map((f) => f.replace(/\.json$/, ''))

// ---------- uploads ----------
function sniff(buf) {
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.length > 8 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  return null
}

// ---------- server ----------
const ADMIN_HTML = path.join(__dirname, 'public', 'admin.html')
const SEC = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'same-origin',
}

const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x')
  const p = u.pathname.replace(/\/+$/, '') || '/'
  try {
    // public
    if (req.method === 'GET' && p === '/api/content') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache', ...SEC })
      return res.end(fs.readFileSync(CONTENT_FILE))
    }
    if (req.method === 'GET' && p === '/admin') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
        ...SEC,
      })
      return res.end(fs.readFileSync(ADMIN_HTML))
    }

    if (req.method === 'GET' && (p === '/api/offerings' || p === '/api/forex')) {
      const f = await (p === '/api/offerings' ? offeringsFeed : forexFeed).get()
      if (!f) return json(res, 502, { error: 'Data source is not reachable right now' }, { 'Cache-Control': 'no-store' })
      return json(res, 200, { updated: new Date(f.fetchedAt).toISOString(), ...(p === '/api/forex' ? f.data : { items: f.data }) }, { 'Cache-Control': 'public, max-age=600' })
    }
    if (req.method === 'GET' && p === '/feed.xml') {
      res.writeHead(200, { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=600', ...SEC })
      return res.end(buildFeed())
    }
    if (req.method === 'POST' && p === '/api/hit') {
      const ip = clientIp(req)
      const l = hitLimit.get(ip)
      if (l && l.until > Date.now() && l.n >= 40) { res.writeHead(204); return res.end() }
      hitLimit.set(ip, { n: (l && l.until > Date.now() ? l.n : 0) + 1, until: l && l.until > Date.now() ? l.until : Date.now() + 60_000 })
      if (!BOT_RE.test(req.headers['user-agent'] || '')) {
        let body = ''
        try { body = await readBody(req, 600) } catch { /* ignore */ }
        let pagePath = '/'
        let ref = ''
        try { const j = JSON.parse(body || '{}'); pagePath = /^\/[\w\-./]*$/.test(j.p || '') ? j.p : '/'; ref = String(j.r || '').slice(0, 300) } catch { /* ignore */ }
        recordHit(req, pagePath, ref)
      }
      res.writeHead(204)
      return res.end()
    }

    if (!p.startsWith('/admin-api/')) return json(res, 404, { error: 'Not found' })

    // all admin-api mutations must carry the custom header (blocks cross-site form posts)
    if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'admin') return json(res, 403, { error: 'Forbidden' })

    if (req.method === 'GET' && p === '/admin-api/auth-options') return json(res, 200, { otp: !!(ADMIN_USERNAME && TG_TOKEN && TG_CHAT) })

    if (req.method === 'POST' && p === '/admin-api/otp/request') {
      const generic = { ok: true, message: 'If that username is right, a code is on its way to Telegram.' }
      if (!(ADMIN_USERNAME && TG_TOKEN && TG_CHAT)) return json(res, 503, { error: 'Telegram login is not set up' })
      const ip = clientIp(req)
      const body = await readJson(req, 1000)
      const ipRec = ipOtp.get(ip)
      if (ipRec && ipRec.until > Date.now() && ipRec.n >= 10) return json(res, 429, { error: 'Too many requests. Try again later.' })
      ipOtp.set(ip, { n: (ipRec && ipRec.until > Date.now() ? ipRec.n : 0) + 1, until: ipRec && ipRec.until > Date.now() ? ipRec.until : Date.now() + 3600_000 })
      if (!sameUser(body.username)) { await new Promise((r) => setTimeout(r, 400)); return json(res, 200, generic) }
      const now = Date.now()
      if (now - otpState.lastSent < 45_000) return json(res, 429, { error: 'A code was just sent. Wait a few seconds before asking for another.' })
      if (otpHour.until > now && otpHour.n >= 6) return json(res, 429, { error: 'Too many codes requested. Try again in an hour.' })
      const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
      const salt = crypto.randomBytes(16)
      try {
        await tgSend(`🔐 <b>shushant.com.np admin</b> login code: <b>${code}</b>\n\nExpires in 5 minutes. Requested from ${xml(String(req.headers['cf-ipcountry'] || 'unknown location'))}. If this was not you, ignore this message.`)
      } catch (e) {
        console.error('telegram send failed:', e.message)
        return json(res, 502, { error: 'Could not send the code to Telegram. Try again, or use the password.' })
      }
      Object.assign(otpState, { hash: otpHash(code, salt), salt, expires: now + 5 * 60_000, tries: 0, lastSent: now })
      otpHour.n = (otpHour.until > now ? otpHour.n : 0) + 1
      otpHour.until = otpHour.until > now ? otpHour.until : now + 3600_000
      return json(res, 200, generic)
    }

    if (req.method === 'POST' && p === '/admin-api/otp/verify') {
      const body = await readJson(req, 1000)
      const ip = clientIp(req)
      const a = attempts.get(ip)
      if (globalFails.until > Date.now() && globalFails.n >= 25) return json(res, 429, { error: 'Too many attempts. Try again in a few minutes.' })
      if (a && a.n >= 5 && a.until > Date.now()) return json(res, 429, { error: 'Too many attempts. Try again in a few minutes.' })
      const fail = async (msg) => {
        const n = (a && a.until > Date.now() ? a.n : 0) + 1
        attempts.set(ip, { n, until: Date.now() + 15 * 60 * 1000 })
        globalFails = { n: (globalFails.until > Date.now() ? globalFails.n : 0) + 1, until: Date.now() + 15 * 60 * 1000 }
        await new Promise((r) => setTimeout(r, 500))
        return json(res, 401, { error: msg })
      }
      const code = String(body.code || '').replace(/\s/g, '')
      if (!sameUser(body.username) || !/^\d{6}$/.test(code) || !otpState.hash || Date.now() > otpState.expires) {
        return fail('That code is not valid or has expired. Request a new one.')
      }
      otpState.tries++
      const ok = (() => { const g = otpHash(code, otpState.salt); return g.length === otpState.hash.length && crypto.timingSafeEqual(g, otpState.hash) })()
      if (!ok) {
        if (otpState.tries >= 5) { otpState.hash = null }
        return fail('Wrong code.')
      }
      otpState.hash = null // single use
      attempts.delete(ip)
      const token = crypto.randomBytes(32).toString('hex')
      sessions.set(token, Date.now() + SESSION_MS)
      return json(res, 200, { ok: true }, {
        'Set-Cookie': `sid=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}`,
      })
    }

    if (req.method === 'POST' && p === '/admin-api/login') {
      const ip = clientIp(req)
      const a = attempts.get(ip)
      if (globalFails.until > Date.now() && globalFails.n >= 25) return json(res, 429, { error: 'Too many attempts. Try again in a few minutes.' })
      if (a && a.n >= 5 && a.until > Date.now()) return json(res, 429, { error: 'Too many attempts. Try again in a few minutes.' })
      const body = await readJson(req, 2000)
      if (!checkPassword(body.password ?? '')) {
        const n = (a && a.until > Date.now() ? a.n : 0) + 1
        attempts.set(ip, { n, until: Date.now() + 15 * 60 * 1000 })
        globalFails = { n: (globalFails.until > Date.now() ? globalFails.n : 0) + 1, until: Date.now() + 15 * 60 * 1000 }
        await new Promise((r) => setTimeout(r, 600))
        return json(res, 401, { error: 'Wrong password' })
      }
      attempts.delete(ip)
      const token = crypto.randomBytes(32).toString('hex')
      sessions.set(token, Date.now() + SESSION_MS)
      return json(res, 200, { ok: true }, {
        'Set-Cookie': `sid=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}`,
      })
    }

    if (!isAuthed(req)) return json(res, 401, { error: 'Not signed in' })

    if (req.method === 'GET' && p === '/admin-api/stats') {
      const days = Object.keys(stats.days).sort().slice(-30)
      const refs = {}
      const paths = {}
      for (const d of days) {
        for (const [k, v] of Object.entries(stats.days[d].refs || {})) refs[k] = (refs[k] || 0) + v
        for (const [k, v] of Object.entries(stats.days[d].paths || {})) paths[k] = (paths[k] || 0) + v
      }
      const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8)
      return json(res, 200, { days: days.map((d) => ({ date: d, views: stats.days[d].views, uniques: stats.days[d].uniques })), refs: top(refs), paths: top(paths) })
    }
    if (req.method === 'GET' && p === '/admin-api/me') return json(res, 200, { ok: true })
    if (req.method === 'POST' && p === '/admin-api/logout') {
      sessions.delete(parseCookies(req).sid)
      return json(res, 200, { ok: true }, { 'Set-Cookie': 'sid=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0' })
    }
    if (req.method === 'GET' && p === '/admin-api/content') return json(res, 200, JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8')))
    if (req.method === 'PUT' && p === '/admin-api/content') {
      let clean
      try { clean = validate(await readJson(req)) } catch (e) { return json(res, e.code || 400, { error: e.message }) }
      try {
        const prevRates = JSON.stringify(JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8')).rates ?? null)
        const { updated: _u, ...a } = clean.rates
        const { updated: _p, ...b } = JSON.parse(prevRates) ?? {}
        if (JSON.stringify(a) !== JSON.stringify(b)) clean.rates.updated = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(new Date())
      } catch { /* keep the submitted date */ }
      snapshot()
      atomicWrite(CONTENT_FILE, JSON.stringify(clean, null, 2))
      return json(res, 200, { ok: true, content: clean })
    }
    if (req.method === 'GET' && p === '/admin-api/versions') return json(res, 200, { versions: listVersions() })
    if (req.method === 'POST' && p === '/admin-api/restore') {
      const { id } = await readJson(req, 1000)
      if (!/^[0-9TZ-]+$/.test(String(id))) return json(res, 400, { error: 'Bad version' })
      const f = path.join(VERSIONS_DIR, id + '.json')
      if (!fs.existsSync(f)) return json(res, 404, { error: 'Version not found' })
      snapshot()
      atomicWrite(CONTENT_FILE, fs.readFileSync(f))
      return json(res, 200, { ok: true, content: JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8')) })
    }
    if (req.method === 'POST' && p === '/admin-api/upload') {
      const body = await readJson(req, 4_500_000)
      const m = /^data:image\/[a-z+]+;base64,(.+)$/.exec(String(body.dataUrl || ''))
      if (!m) return json(res, 400, { error: 'Send an image' })
      const buf = Buffer.from(m[1], 'base64')
      if (buf.length > 3_000_000) return json(res, 413, { error: 'Image is larger than 3 MB' })
      const ext = sniff(buf)
      if (!ext) return json(res, 400, { error: 'Only WebP, JPEG or PNG images are allowed' })
      const name = crypto.randomBytes(8).toString('hex') + '.' + ext
      fs.writeFileSync(path.join(UPLOADS_DIR, name), buf, { mode: 0o644 })
      return json(res, 200, { url: '/uploads/' + name })
    }
    return json(res, 404, { error: 'Not found' })
  } catch (e) {
    return json(res, e.code === 413 ? 413 : 500, { error: e.code === 413 ? 'Request too large' : 'Server error' })
  }
})

server.listen(PORT, '127.0.0.1', () => console.log('shushant-admin listening on 127.0.0.1:' + PORT))
