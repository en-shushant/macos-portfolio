// Text helpers for the Nepali and text tools. Everything runs in the browser.

// ---------- Preeti -> Unicode ----------
const PREETI: Record<string, string> = {
  a: "ब", b: "द", c: "अ", d: "म", e: "भ", f: "ा", g: "न", h: "ज", i: "ष्", j: "व", k: "प", l: "ि", m: "स", n: "ल", o: "य", p: "उ",
  q: "त्र", r: "च", s: "क", t: "त", u: "ग", v: "ख", w: "ध", x: "ह", y: "थ", z: "श",
  A: "ब्", B: "द्", C: "ऋ", D: "म्", E: "भ्", F: "ँ", G: "न्", H: "ज्", I: "क्ष", J: "व्", K: "प्", L: "ी", M: "ः", N: "ल्", O: "इ", P: "ए",
  Q: "त्त", R: "च्", S: "क्", T: "त्", U: "ग्", V: "ख्", W: "ध्", X: "ह्", Y: "थ्", Z: "श्",
  "0": "ण्", "1": "ज्ञ", "2": "द्य", "3": "घ", "4": "द्ध", "5": "छ", "6": "ट", "7": "ठ", "8": "ड", "9": "ढ",
  "!": "१", "@": "२", "#": "३", $: "४", "%": "५", "^": "६", "&": "७", "*": "८", "(": "९", ")": "०",
  "-": "(", _: ")", "+": "ं", "=": ".", "\\": "्", "|": "्र", "[": "ृ", "]": "े", "{": "र्", "}": "ै", ";": "स", ":": "स्",
  "'": "ु", '"': "ू", ",": ",", "<": "ङ", ">": "श्र", ".": "।", "/": "र", "?": "रु", "~": "ञ्", "`": "ञ",
}

export function preetiToUnicode(input: string): string {
  let out = ""
  for (const ch of input) out += PREETI[ch] ?? ch
  out = out.replace(/ाे/g, "ो").replace(/ाै/g, "ौ").replace(/अो/g, "ओ").replace(/अौ/g, "औ").replace(/अा/g, "आ")
  // The short-i matra is typed BEFORE its consonant in Preeti but belongs AFTER the whole conjunct in Unicode
  out = out.replace(/ि((?:[क-ह]्)*[क-ह])/g, "$1ि")
  // Reph (र्) is typed AFTER the syllable it sits above but belongs BEFORE it
  out = out.replace(/((?:[क-ह]्)*[क-ह][ािीुूृेैोौंँः]*)र्/g, "र्$1")
  return out
}

// ---------- Roman typing -> Devanagari (offline, phonetic) ----------
const VOWELS: [string, string, string][] = [
  // roman, independent, matra
  ["aa", "आ", "ा"], ["ai", "ऐ", "ै"], ["au", "औ", "ौ"], ["ii", "ई", "ी"], ["ee", "ई", "ी"], ["uu", "ऊ", "ू"], ["oo", "ऊ", "ू"], ["rri", "ऋ", "ृ"],
  ["a", "अ", ""], ["i", "इ", "ि"], ["u", "उ", "ु"], ["e", "ए", "े"], ["o", "ओ", "ो"],
]
const CONSONANTS: [string, string][] = [
  ["chh", "छ"], ["ksh", "क्ष"], ["shr", "श्र"], ["kh", "ख"], ["gh", "घ"], ["ng", "ङ"], ["ch", "च"], ["jh", "झ"], ["Th", "ठ"], ["Dh", "ढ"],
  ["th", "थ"], ["dh", "ध"], ["ph", "फ"], ["bh", "भ"], ["sh", "श"], ["gy", "ज्ञ"], ["tr", "त्र"],
  ["k", "क"], ["g", "ग"], ["c", "च"], ["j", "ज"], ["T", "ट"], ["D", "ड"], ["N", "ण"], ["t", "त"], ["d", "द"], ["n", "न"], ["p", "प"], ["f", "फ"],
  ["b", "ब"], ["m", "म"], ["Y", "ञ"], ["y", "य"], ["r", "र"], ["l", "ल"], ["w", "व"], ["v", "व"], ["s", "स"], ["S", "ष"], ["h", "ह"], ["q", "क"], ["z", "ज"],
]
const DIGITS = "०१२३४५६७८९"
const HALANT = "्"

export function romanToDevanagari(input: string): string {
  let out = ""
  let pending = false // last thing written is a consonant followed by a halant
  const settle = () => { if (pending) { out = out.slice(0, -1); pending = false } } // consonant at word end/with 'a': drop the halant
  let i = 0
  while (i < input.length) {
    const rest = input.slice(i)
    const v = VOWELS.find(([r]) => rest.startsWith(r))
    if (v) {
      if (pending) { out = out.slice(0, -1) + v[2]; pending = false } else out += v[1]
      i += v[0].length
      continue
    }
    const c = CONSONANTS.find(([r]) => rest.startsWith(r))
    if (c) { out += c[1] + HALANT; pending = true; i += c[0].length; continue }
    const ch = input[i]
    if (ch === "M") { settle(); out += "ं" }
    else if (ch === "H") { settle(); out += "ः" }
    else if (ch === ".") { settle(); out += "।" }
    else if (/[0-9]/.test(ch)) { settle(); out += DIGITS[Number(ch)] }
    else if (/[A-Za-z]/.test(ch)) { const lower = ch.toLowerCase(); if (lower !== ch) { input = input.slice(0, i) + lower + input.slice(i + 1); continue } settle(); out += ch }
    else { settle(); out += ch }
    i++
  }
  settle()
  return out
}

// ---------- Fancy Unicode text ----------
type Style = { name: string; map: (ch: string) => string }
const code = (c: string) => c.codePointAt(0)!
const isUp = (c: string) => c >= "A" && c <= "Z"
const isLo = (c: string) => c >= "a" && c <= "z"
const isDg = (c: string) => c >= "0" && c <= "9"

// Mathematical alphanumerics: start code points for upper, lower, (digits), with holes patched from the Letterlike block
const math = (up: number, lo: number, dg?: number, holes: Record<string, number> = {}) => (ch: string) => {
  if (holes[ch]) return String.fromCodePoint(holes[ch])
  if (isUp(ch)) return String.fromCodePoint(up + code(ch) - 65)
  if (isLo(ch)) return String.fromCodePoint(lo + code(ch) - 97)
  if (dg !== undefined && isDg(ch)) return String.fromCodePoint(dg + code(ch) - 48)
  return ch
}
const SMALLCAPS: Record<string, string> = { a: "ᴀ", b: "ʙ", c: "ᴄ", d: "ᴅ", e: "ᴇ", f: "ꜰ", g: "ɢ", h: "ʜ", i: "ɪ", j: "ᴊ", k: "ᴋ", l: "ʟ", m: "ᴍ", n: "ɴ", o: "ᴏ", p: "ᴘ", q: "ǫ", r: "ʀ", s: "ꜱ", t: "ᴛ", u: "ᴜ", v: "ᴠ", w: "ᴡ", x: "x", y: "ʏ", z: "ᴢ" }

export const FANCY_STYLES: Style[] = [
  { name: "Bold", map: math(0x1d400, 0x1d41a, 0x1d7ce) },
  { name: "Italic", map: math(0x1d434, 0x1d44e, undefined, { h: 0x210e }) },
  { name: "Bold italic", map: math(0x1d468, 0x1d482) },
  { name: "Script", map: math(0x1d49c, 0x1d4b6, undefined, { B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b, e: 0x212f, g: 0x210a, o: 0x2134 }) },
  { name: "Bold script", map: math(0x1d4d0, 0x1d4ea) },
  { name: "Fraktur", map: math(0x1d504, 0x1d51e, undefined, { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 }) },
  { name: "Bold fraktur", map: math(0x1d56c, 0x1d586) },
  { name: "Double-struck", map: math(0x1d538, 0x1d552, 0x1d7d8, { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124 }) },
  { name: "Sans", map: math(0x1d5a0, 0x1d5ba, 0x1d7e2) },
  { name: "Sans bold", map: math(0x1d5d4, 0x1d5ee, 0x1d7ec) },
  { name: "Sans italic", map: math(0x1d608, 0x1d622) },
  { name: "Monospace", map: math(0x1d670, 0x1d68a, 0x1d7f6) },
  { name: "Circled", map: (ch) => isUp(ch) ? String.fromCodePoint(0x24b6 + code(ch) - 65) : isLo(ch) ? String.fromCodePoint(0x24d0 + code(ch) - 97) : ch === "0" ? "⓪" : isDg(ch) ? String.fromCodePoint(0x2460 + code(ch) - 49) : ch },
  { name: "Fullwidth", map: (ch) => ch === " " ? "　" : code(ch) >= 33 && code(ch) <= 126 ? String.fromCodePoint(code(ch) + 0xfee0) : ch },
  { name: "Small caps", map: (ch) => SMALLCAPS[ch.toLowerCase()] && isLo(ch.toLowerCase()) ? SMALLCAPS[ch.toLowerCase()] : ch },
]
// Combining styles act on the whole string
export const FANCY_COMBINING: { name: string; apply: (s: string) => string }[] = [
  { name: "Underline", apply: (s) => [...s].map((c) => (c === " " ? c : c + "̲")).join("") },
  { name: "Strikethrough", apply: (s) => [...s].map((c) => (c === " " ? c : c + "̶")).join("") },
  { name: "Spaced out", apply: (s) => [...s].join(" ") },
]

export function fancy(text: string, style: Style) {
  return [...text].map(style.map).join("")
}
