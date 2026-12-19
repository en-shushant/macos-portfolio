'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import ToolIcon, { DoodleDefs, SKILL_ICONS } from "@/components/ToolIcon"
import TodayCard from "@/components/TodayCard"
import CalendarWidget from "@/components/CalendarWidget"
import ClockWidget from "@/components/ClockWidget"
import GlassLayers from "@/components/glass/GlassLayers"
import { sfx } from "@/components/sounds"
import { TerminalApp, MailApp, SettingsApp } from "@/components/mac/Apps"
import { WALLPAPERS } from "@/components/mac/wallpapers"

export type DeskItem = { name: string; desc: string; icon: string; cat: string; tool?: string; embed?: string }
type Link = { label: string; url: string }
export type DeskContent = {
  hero: { paragraphs: string[] }
  projects: { title: string; category: string; desc: string; link: string; tags: string; story?: string }[]
  skills: { name: string; desc: string }[]
  contact: { email: string }
  socialLinks: Link[]
}
type Post = { date: string; text: string }

type Props = {
  content: DeskContent
  posts: Post[]
  workLinks: Link[]
  tools: DeskItem[]
  cats: [string, string][]
  belt: string[]
  onOpenTool: (index: number, from?: HTMLElement | null) => void
  onOpenCalendar: (el?: HTMLElement) => void
  theme: "light" | "dark"
  onToggleTheme: (e: React.MouseEvent) => void
  chimes: boolean
  onToggleChimes: () => void
}

type Kind = "folder" | "projects" | "notes" | "skills" | "about" | "bookmarks" | "terminal" | "mail" | "settings" | "contacts"
type Bm = { id: string; title: string; url?: string; tool?: string; icon?: string }
type Win = { id: string; kind: Kind; cat?: string; x: number; y: number; z: number; max: boolean }


const BAR = 28
const SIZES: Record<Kind, [number, number]> = { folder: [780, 520], projects: [720, 560], notes: [760, 480], skills: [580, 420], about: [780, 680], bookmarks: [560, 460], terminal: [600, 380], mail: [520, 440], settings: [620, 440], contacts: [560, 520] }

const fmtDate = (d: string) => {
  const dt = new Date(d + "T00:00:00")
  return isNaN(+dt) ? d : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

function Linkified({ text }: { text: string }) {
  return (
    <>
      {text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
        i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="mac-link break-all">{part}</a> : <span key={i}>{part}</span>
      )}
    </>
  )
}

// ---------- icons
function FolderArt({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 52" aria-hidden="true">
      <defs>
        <linearGradient id="mf-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5eb6f7" /><stop offset="1" stopColor="#2f86e6" /></linearGradient>
        <linearGradient id="mf-front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fd3ff" /><stop offset="1" stopColor="#3d9bf2" /></linearGradient>
      </defs>
      <path d="M4 8a4 4 0 0 1 4-4h14.5a4 4 0 0 1 3 1.4L30 10h26a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="url(#mf-back)" />
      <path d="M4 18a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="url(#mf-front)" />
      <path d="M8 14.6h48a3.4 3.4 0 0 1 3.4 3.4" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1" />
    </svg>
  )
}

function DocArt({ kind }: { kind: "notes" | "readme" }) {
  return (
    <svg viewBox="0 0 64 52" className="mac-doc" aria-hidden="true">
      <path d="M14 3h26l12 12v32a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" fill={kind === "notes" ? "#ffe27a" : "#fff"} stroke="#0003" />
      <path d="M40 3v9a3 3 0 0 0 3 3h9Z" fill="#0002" />
      {[22, 28, 34, 40].map((y) => <line key={y} x1="18" x2={kind === "notes" ? 46 : 40} y1={y} y2={y} stroke={kind === "notes" ? "#b8962e" : "#9aa5b8"} strokeWidth="1.6" strokeLinecap="round" />)}
    </svg>
  )
}

function DockTile({ kind, day }: { kind: "finder" | "contacts" | "about" | "projects" | "notes" | "calendar" | "mail" | "github" | "bookmarks" | "terminal" | "settings" | "trash"; day?: number }) {
  const sq = "M32 2C13 2 2 13 2 32s11 30 30 30 30-11 30-30S51 2 32 2Z"
  // macOS-style squircle (superellipse) body, with a soft top light and a thin inner edge
  const body = (id: string, a: string, b: string) => (
    <>
      <defs>
        <linearGradient id={"g-" + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <linearGradient id={"h-" + id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M32 2C6 2 2 6 2 32s4 30 30 30 30-4 30-30S58 2 32 2Z" fill={`url(#g-${id})`} />
      <path d="M32 2C6 2 2 6 2 32s4 30 30 30 30-4 30-30S58 2 32 2Z" fill={`url(#h-${id})`} />
      <path d="M32 2.6C6.6 2.6 2.6 6.6 2.6 32s4 29.4 29.4 29.4S61.4 57.4 61.4 32 57.4 2.6 32 2.6Z" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1" />
    </>
  )
  void sq
  // supplied icon artwork (finder, contacts): a light and a dark variant, swapped by theme in CSS
  if (kind === "finder" || kind === "contacts" || kind === "notes" || kind === "mail" || kind === "terminal" || kind === "bookmarks" || kind === "settings" || kind === "github") {
    const nm = kind === "bookmarks" ? "safari" : kind
    return (
      <>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dk-img dk-l" src={`/img/icons/${nm}-light.png`} alt="" width={64} height={64} draggable={false} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="dk-img dk-d" src={`/img/icons/${nm}-dark.png`} alt="" width={64} height={64} draggable={false} />
      </>
    )
  }
  if (kind === "calendar")
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs><linearGradient id="g-cal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#e9ebf0" /></linearGradient></defs>
        <path d="M32 2C6 2 2 6 2 32s4 30 30 30 30-4 30-30S58 2 32 2Z" fill="url(#g-cal)" />
        <text x="32" y="19" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#ff3b30" fontFamily="system-ui" letterSpacing=".6">{new Date().toLocaleString("en", { month: "short" }).toUpperCase()}</text>
        <text x="32" y="51" textAnchor="middle" fontSize="33" fontWeight="300" fill="#1d1d1f" fontFamily="system-ui">{day ?? ""}</text>
        <path d="M32 2.6C6.6 2.6 2.6 6.6 2.6 32s4 29.4 29.4 29.4S61.4 57.4 61.4 32 57.4 2.6 32 2.6Z" fill="none" stroke="#000" strokeOpacity=".08" />
      </svg>
    )
  const bg: Record<string, [string, string]> = { finder: ["#5fd0ff", "#1f6bff"], contacts: ["#c4c8d0", "#8e939e"], about: ["#ffb340", "#ff6a1f"], projects: ["#5eb6f7", "#2f6be6"], notes: ["#fffdf3", "#f3efe0"], mail: ["#59c9ff", "#1478f5"], bookmarks: ["#5ad0ff", "#0a6cf0"], github: ["#4a4f5a", "#16181e"], terminal: ["#3b3d44", "#0c0d10"], settings: ["#cfd3da", "#868c97"], trash: ["#e6e9ee", "#a6adb9"] }
  const [a, b] = bg[kind]
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {body(kind, a, b)}
      {kind === "about" && <><path d="M20 12h17l9 9v29a3 3 0 0 1-3 3H20a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3Z" fill="#fff" /><path d="M37 12v7a2 2 0 0 0 2 2h7Z" fill="#ffd9b8" />{[30, 37, 44].map((y) => <line key={y} x1="23" x2="41" y1={y} y2={y} stroke="#ff8a3d" strokeWidth="2" strokeLinecap="round" />)}</>}
      {kind === "projects" && <path d="M12 22a4 4 0 0 1 4-4h10l4 4h18a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z" fill="#fff" fillOpacity=".94" />}
      {kind === "trash" && <><path d="M19 22h26l-2 28a3 3 0 0 1-3 3H24a3 3 0 0 1-3-3Z" fill="#fff" fillOpacity=".75" /><rect x="16" y="16" width="32" height="5" rx="2.5" fill="#fff" fillOpacity=".95" /><path d="M27 28v18M32 28v18M37 28v18" stroke="#a6adb9" strokeWidth="2" strokeLinecap="round" /></>}
    </svg>
  )
}

// Site icon straight from the site itself (no third-party lookup); falls back to the first letter
function Favicon({ host, icon }: { host: string; icon?: string }) {
  const [n, setN] = useState(0)
  const hue = Array.from(host).reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)
  const letter = { background: `linear-gradient(hsl(${hue} 70% 62%), hsl(${(hue + 30) % 360} 70% 45%))`, color: "#fff" }
  // custom icon: an emoji or a short symbol typed by the visitor, or an https image address
  if (icon && /^https:\/\//i.test(icon)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="mw-bm-img" src={icon} alt="" width={36} height={36} loading="lazy" referrerPolicy="no-referrer" />
  }
  if (icon) return <span className="mw-bm-fav mw-bm-emoji" aria-hidden="true">{icon}</span>
  // a bundled icon for sites we know (some sites forbid embedding their icons), then the site's own icons; no third-party lookup. Falls back to a coloured first letter
  const tries = [`/img/sites/${host}.png`, `https://${host}/apple-touch-icon.png`, `https://${host}/favicon.ico`]
  if (!host || n >= tries.length) return <span className="mw-bm-fav" style={letter} aria-hidden="true">{(host[0] || "?").toUpperCase()}</span>
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="mw-bm-img" src={tries[n]} alt="" width={36} height={36} loading="lazy" referrerPolicy="no-referrer" onError={() => setN((v) => v + 1)} />
}

// Lens map for real Liquid Glass refraction (Chromium: SVG displacement inside backdrop-filter). Red = x pull, green = y pull,
// strongest at the rim and neutral (128) in the middle, so the background bends at the edges like thick glass.
const LENS_MAP = "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22200%22%20height%3D%22120%22%20preserveAspectRatio%3D%22none%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22x%22%20x1%3D%220%22%20x2%3D%221%22%20y1%3D%220%22%20y2%3D%220%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%23ff0000%22/%3E%3Cstop%20offset%3D%22.16%22%20stop-color%3D%22%23800000%22/%3E%3Cstop%20offset%3D%22.84%22%20stop-color%3D%22%23800000%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23000000%22/%3E%3C/linearGradient%3E%3ClinearGradient%20id%3D%22y%22%20x1%3D%220%22%20x2%3D%220%22%20y1%3D%220%22%20y2%3D%221%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%2300ff00%22/%3E%3Cstop%20offset%3D%22.26%22%20stop-color%3D%22%23008000%22/%3E%3Cstop%20offset%3D%22.74%22%20stop-color%3D%22%23008000%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23000000%22/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect%20width%3D%22200%22%20height%3D%22120%22%20fill%3D%22%23000%22/%3E%3Crect%20width%3D%22200%22%20height%3D%22120%22%20fill%3D%22url%28%23x%29%22/%3E%3Crect%20width%3D%22200%22%20height%3D%22120%22%20fill%3D%22url%28%23y%29%22%20style%3D%22mix-blend-mode%3Ascreen%22/%3E%3C/svg%3E"
function LensFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }} focusable="false">
      <defs>
        <filter id="lg-refract" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
          <feImage href={LENS_MAP} preserveAspectRatio="none" result="map" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.2" result="soft" />
          <feDisplacementMap in="soft" in2="map" scale="34" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  )
}

function Wallpaper() {
  return (
    <div className="mac-wall" aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <circle className="mw-sun" cx="1180" cy="520" r="120" />
        <path className="mw-far" d="M0 620 L160 520 L240 560 L380 430 L470 500 L600 380 L690 470 L820 400 L940 520 L1060 450 L1200 540 L1340 440 L1460 520 L1600 470 L1600 900 L0 900Z" />
        <path className="mw-snow" d="M345 462 L380 430 L418 466 L396 455 L378 471 L362 458Z M565 410 L600 380 L638 416 L618 405 L601 420 L584 407Z M790 425 L820 400 L852 430 L834 421 L820 434 L805 423Z M1312 466 L1340 440 L1370 468 L1352 460 L1340 472 L1326 462Z" />
        <path className="mw-mid" d="M0 700 Q200 600 420 680 T800 660 T1200 690 T1600 640 L1600 900 L0 900Z" />
        <path className="mw-near" d="M0 790 Q300 730 640 790 T1300 780 T1600 770 L1600 900 L0 900Z" />
      </svg>
    </div>
  )
}

// ---------- window frame
function Frame({ win, title, active, narrow, onFocus, onClose, onMove, onMax, children }: {
  win: Win; title: string; active: boolean; narrow: boolean
  onFocus: () => void; onClose: () => void; onMove: (x: number, y: number) => void; onMax: () => void; children: ReactNode
}) {
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const [w, h] = SIZES[win.kind]
  const full = narrow || win.max
  const style: CSSProperties = full
    ? { left: 8, right: 8, top: BAR + 8, bottom: 92, zIndex: win.z }
    : { left: win.x, top: win.y, width: w, height: h, maxWidth: "calc(100vw - 16px)", maxHeight: "calc(100dvh - 130px)", zIndex: win.z }
  return (
    <div className={"mw" + (active ? " is-active" : "")} role="dialog" aria-label={title} style={style} onPointerDownCapture={onFocus}>
      <div
        className="mw-bar"
        onPointerDown={(e) => {
          if (full || (e.target as HTMLElement).closest("button")) return
          drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y }
          ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const x = Math.min(window.innerWidth - 90, Math.max(90 - w, e.clientX - drag.current.dx))
          const y = Math.min(window.innerHeight - 60, Math.max(BAR, e.clientY - drag.current.dy))
          onMove(x, y)
        }}
        onPointerUp={() => { drag.current = null }}
        onDoubleClick={() => { if (!narrow) onMax() }}
      >
        <span className="mw-lights">
          <button className="tl tl-r" aria-label={"Close " + title} onClick={onClose} />
          <button className="tl tl-y" aria-label={"Minimise " + title} onClick={onClose} />
          <button className="tl tl-g" aria-label={"Zoom " + title} onClick={onMax} disabled={narrow} />
        </span>
        <span className="mw-title">{title}</span>
      </div>
      <div className="mw-body">{children}</div>
    </div>
  )
}

export default function MacDesktop(p: Props) {
  const { content, posts, tools, cats, onOpenTool } = p
  const [wins, setWins] = useState<Win[]>([])
  const [selected, setSelected] = useState<string>("")
  const [narrow, setNarrow] = useState(false)
  const [coarse, setCoarse] = useState(false)
  const [clock, setClock] = useState("")
  const [day, setDay] = useState<number | undefined>()
  const [menu, setMenu] = useState("")
  const [wpId, setWpId] = useState("himalaya")
  const [battery, setBattery] = useState<number | null>(null)
  const [trashMsg, setTrashMsg] = useState(false)
  useEffect(() => { try { const v = localStorage.getItem("wallpaper"); if (v && WALLPAPERS.some((w) => w.id === v)) setWpId(v) } catch {} }, [])
  const wallpaper = WALLPAPERS.find((w) => w.id === wpId) ?? WALLPAPERS[0]
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; addEventListener: (t: string, f: () => void) => void }> }
    nav.getBattery?.().then((b) => { const u = () => setBattery(Math.round(b.level * 100)); u(); b.addEventListener("levelchange", u) }).catch(() => {})
  }, [])
  const [spot, setSpot] = useState(false)
  const [q, setQ] = useState("")
  const [sel, setSel] = useState(0)
  const zTop = useRef(10)
  // single click on a tool folder: a list popover with an arrow, kept inside the visible screen
  const [pop, setPop] = useState<{ cat: string; r: { left: number; right: number; top: number; bottom: number } } | null>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const [popPos, setPopPos] = useState<{ left: number; top: number; side: "l" | "r" | "t" | "b"; arrow: number } | null>(null)
  useLayoutEffect(() => {
    const el = popRef.current
    if (!pop || !el) { setPopPos(null); return }
    const vw = window.innerWidth, vh = window.innerHeight
    const w = el.offsetWidth, h = el.offsetHeight, gap = 12, top0 = BAR + 8, bot0 = vh - 96, m = 8
    const cy = (pop.r.top + pop.r.bottom) / 2, cx = (pop.r.left + pop.r.right) / 2
    let side: "l" | "r" | "t" | "b" = "l", left = 0, top = 0, arrow = 0
    if (pop.r.left - gap - w >= m) side = "l"
    else if (pop.r.right + gap + w <= vw - m) side = "r"
    else side = pop.r.top - gap - h >= top0 ? "t" : "b"
    if (side === "l" || side === "r") {
      left = side === "l" ? pop.r.left - gap - w : pop.r.right + gap
      top = Math.min(Math.max(top0, cy - h / 2), Math.max(top0, bot0 - h))
      arrow = Math.min(Math.max(18, cy - top), h - 18)
    } else {
      left = Math.min(Math.max(m, cx - w / 2), vw - w - m)
      top = side === "t" ? pop.r.top - gap - h : pop.r.bottom + gap
      top = Math.min(Math.max(top0, top), Math.max(top0, bot0 - h))
      arrow = Math.min(Math.max(18, cx - left), w - 18)
    }
    setPopPos({ left, top, side, arrow })
  }, [pop, narrow])
  useEffect(() => { if (!pop) return; const c = () => setPop(null); window.addEventListener("resize", c); return () => window.removeEventListener("resize", c) }, [pop])
  const [bms, setBms] = useState<Bm[]>([])
  const [bmLoaded, setBmLoaded] = useState(false)
  const [bmTitle, setBmTitle] = useState("")
  const [bmUrl, setBmUrl] = useState("")
  const [bmIcon, setBmIcon] = useState("")
  const [bmErr, setBmErr] = useState("")
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem("bookmarks") || "[]"); if (Array.isArray(v)) setBms(v.filter((b) => b && typeof b.id === "string" && typeof b.title === "string").slice(0, 100)) } catch {}
    setBmLoaded(true)
  }, [])
  useEffect(() => { if (bmLoaded) { try { localStorage.setItem("bookmarks", JSON.stringify(bms)) } catch {} } }, [bms, bmLoaded])
  const toolMarked = (name: string) => bms.some((b) => b.tool === name)
  const toggleToolBm = (name: string) => { sfx("tink"); setBms((l) => (l.some((b) => b.tool === name) ? l.filter((b) => b.tool !== name) : [...l, { id: "t" + Date.now(), title: name, tool: name }])) }
  const addUrlBm = (e: React.FormEvent) => {
    e.preventDefault()
    let u = bmUrl.trim()
    if (!u) { setBmErr("Enter a web address."); return }
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u
    let host = ""
    try { const x = new URL(u); if (x.protocol !== "https:" && x.protocol !== "http:") throw 0; host = x.hostname.replace(/^www\./, "") } catch { setBmErr("That doesn't look like a web address."); return }
    const raw = bmIcon.trim()
    const icon = raw && (/^https:\/\/[^\s]+$/i.test(raw) ? raw.slice(0, 300) : Array.from(raw).slice(0, 2).join(""))
    if (bms.length >= 100) { setBmErr("Bookmark limit reached (100)."); return }
    sfx("pop")
    setBms((l) => [...l, { id: "u" + Date.now(), title: bmTitle.trim().slice(0, 80) || host, url: u, ...(icon ? { icon } : {}) }])
    setBmTitle(""); setBmUrl(""); setBmIcon(""); setBmErr("")
  }
  // visitor's own microblog posts: kept only in this browser (localStorage), never sent anywhere
  const [mine, setMine] = useState<{ id: string; date: string; text: string; title?: string }[]>([])
  const [mineLoaded, setMineLoaded] = useState(false)
  const [draft, setDraft] = useState("")
  const [fHist, setFHist] = useState<{ st: string[]; i: number }>({ st: [], i: -1 })
  const [fView, setFView] = useState<"grid" | "list">("grid")
  const [fQ, setFQ] = useState("")
  const [noteSel, setNoteSel] = useState("")
  const [draftTitle, setDraftTitle] = useState("")
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem("microblog") || "[]"); if (Array.isArray(v)) setMine(v.filter((x) => x && typeof x.id === "string" && typeof x.text === "string" && typeof x.date === "string").map((x) => ({ id: x.id, date: x.date, text: x.text, title: typeof x.title === "string" ? x.title : undefined })).slice(0, 200)) } catch {}
    setMineLoaded(true)
  }, [])
  useEffect(() => { if (mineLoaded) { try { localStorage.setItem("microblog", JSON.stringify(mine)) } catch {} } }, [mine, mineLoaded])
  const addMine = (e: React.FormEvent) => {
    e.preventDefault()
    const t = draft.trim().slice(0, 500), ti = draftTitle.trim().slice(0, 80)
    if ((!t && !ti) || mine.length >= 200) return
    sfx("pop")
    setMine((l) => [{ id: "m" + Date.now(), date: new Date().toISOString().slice(0, 10), text: t, title: ti || undefined }, ...l])
    setDraft(""); setDraftTitle(""); setNoteSel("")
  }
  const split = (t: string) => { const m = t.match(/^(.{1,60}?[.!?:])\s+([\s\S]*)$/); return m ? { title: m[1], body: m[2] } : t.length <= 60 ? { title: t, body: "" } : { title: t.slice(0, 57) + "…", body: t } }
  const feed = [...mine.map((x) => ({ ...x, own: true, ttl: x.title || split(x.text).title, body: x.title ? x.text : split(x.text).body })), ...posts.map((x) => ({ id: "s" + x.date + x.text, date: x.date, text: x.text, own: false, ttl: split(x.text).title, body: split(x.text).body }))]
  // to-do list: this browser only (localStorage)
  const [todos, setTodos] = useState<{ id: string; text: string; done: boolean }[]>([])
  const [todoLoaded, setTodoLoaded] = useState(false)
  const [todoIn, setTodoIn] = useState("")
  useEffect(() => {
    try { const v = JSON.parse(localStorage.getItem("todos") || "[]"); if (Array.isArray(v)) setTodos(v.filter((x) => x && typeof x.id === "string" && typeof x.text === "string").map((x) => ({ id: x.id, text: x.text.slice(0, 120), done: !!x.done })).slice(0, 100)) } catch {}
    setTodoLoaded(true)
  }, [])
  useEffect(() => { if (todoLoaded) { try { localStorage.setItem("todos", JSON.stringify(todos)) } catch {} } }, [todos, todoLoaded])
  const dockRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [refract, setRefract] = useState(false)
  const [glx, setGlx] = useState(false)
  useEffect(() => {
    // refraction needs SVG filters inside backdrop-filter: Chromium only (Safari and Firefox keep the blur + highlight look)
    setRefract(/Chrome\//.test(navigator.userAgent))
    const root = rootRef.current
    if (!root || !document.documentElement.classList.contains("motion-ok")) return
    let raf = 0, x = 0, y = 0
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(() => { raf = 0; root.style.setProperty("--px", x + "px"); root.style.setProperty("--py", y + "px") }) }
    window.addEventListener("pointermove", move, { passive: true })
    return () => { window.removeEventListener("pointermove", move); if (raf) cancelAnimationFrame(raf) }
  }, [])

  useEffect(() => {
    const m1 = window.matchMedia("(max-width: 767px)"), m2 = window.matchMedia("(pointer: coarse)")
    const f = () => { setNarrow(m1.matches); setCoarse(m2.matches) }
    f(); m1.addEventListener("change", f); m2.addEventListener("change", f)
    const tick = () => {
      const d = new Date()
      setClock(d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) + "  " + d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true }))
      setDay(d.getDate())
    }
    tick(); const t = setInterval(tick, 20000)
    return () => { m1.removeEventListener("change", f); m2.removeEventListener("change", f); clearInterval(t) }
  }, [])

  const titleOf = useCallback((w: Win) => (w.kind === "folder" ? "Finder" : { projects: "Things I built", notes: "Notes", skills: "Skills", about: "Read Me", bookmarks: "Safari", terminal: "Terminal", mail: "Mail", settings: "System Settings", contacts: "Contacts", folder: "" }[w.kind]), [cats])

  const openWin = useCallback((kind: Kind, cat?: string) => {
    sfx("pop")
    const id = kind
    setWins((ws) => {
      const z = ++zTop.current
      if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, z, cat: cat ?? w.cat } : w))
      const n = ws.length
      const [w0, h0] = SIZES[kind]
      const vw = window.innerWidth, vh = window.innerHeight
      const w1 = Math.min(w0, vw - 16), h1 = Math.min(h0, vh - 130), off = (n % 5) * 24
      const x = Math.max(8, (vw - w1) / 2 + off), y = Math.max(BAR + 8, BAR + (vh - BAR - 100 - h1) / 2 + off)
      return [...ws, { id, kind, cat, x, y, z, max: false }]
    })
  }, [])
  const focusWin = (id: string) => setWins((ws) => { const top = Math.max(...ws.map((w) => w.z)); const w = ws.find((x) => x.id === id); return w && w.z < top ? ws.map((x) => (x.id === id ? { ...x, z: ++zTop.current } : x)) : ws })
  const activeId = wins.length ? wins.reduce((a, b) => (b.z > a.z ? b : a)).id : ""
  const activeWin = wins.find((w) => w.id === activeId)

  // First visit on a wide screen: show the Read Me window
  useEffect(() => { if (!window.matchMedia("(max-width: 767px)").matches) openWin("about") }, [openWin])

  // Spotlight: Cmd/Ctrl+K or "/"
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName))) { e.preventDefault(); sfx("spot"); setSpot(true); setQ(""); setSel(0) }
      if (e.key === "Escape") { setSpot(false); setMenu(""); setPop(null) }
    }
    window.addEventListener("keydown", k)
    return () => window.removeEventListener("keydown", k)
  }, [])
  const spotRes = useMemo(() => {
    const s = q.trim().toLowerCase()
    return tools.map((it, i) => ({ it, i })).filter(({ it }) => !s || (it.name + " " + it.desc).toLowerCase().includes(s)).slice(0, 8)
  }, [q, tools])

  // Dock magnification (mouse only). Transform-only: base positions are measured once on enter, scales are eased in a
  // rAF loop, and neighbours slide aside with translateX, so nothing triggers layout while the pointer moves.
  const dk = useRef<{ base: number[]; cur: number[]; tgt: number[]; raf: number; mx: number | null } | null>(null)
  const DK = 52
  const dkStep = () => {
    const st = dk.current, root = dockRef.current
    if (!st || !root) return
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-dk]"))
    let moving = false
    for (let i = 0; i < els.length; i++) {
      st.tgt[i] = st.mx == null ? 1 : 1 + 0.6 * Math.exp(-(((st.mx - st.base[i]) / 64) ** 2))
      const d = st.tgt[i] - st.cur[i]
      if (Math.abs(d) > 0.002) { st.cur[i] += d * 0.28; moving = true } else st.cur[i] = st.tgt[i]
    }
    const extra = st.cur.map((c) => DK * (c - 1)), total = extra.reduce((x, y) => x + y, 0)
    root.style.setProperty("--gx", String(1 + (total + 2) / Math.max(1, root.offsetWidth)))
    let before = 0
    els.forEach((el, i) => {
      const shift = -total / 2 + before + extra[i] / 2
      before += extra[i]
      el.style.transform = `translateX(${shift.toFixed(2)}px) scale(${st.cur[i].toFixed(3)})`
    })
    st.raf = moving || st.mx != null ? requestAnimationFrame(dkStep) : 0
  }
  const magnify = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !dockRef.current) return
    if (!dk.current) {
      const els = Array.from(dockRef.current.querySelectorAll<HTMLElement>("[data-dk]"))
      dk.current = { base: els.map((el) => { const r = el.getBoundingClientRect(); return r.left + r.width / 2 }), cur: els.map(() => 1), tgt: els.map(() => 1), raf: 0, mx: null }
    }
    dk.current.mx = e.clientX
    if (!dk.current.raf) dk.current.raf = requestAnimationFrame(dkStep)
  }
  const unmagnify = () => { if (dk.current) { dk.current.mx = null; if (!dk.current.raf) dk.current.raf = requestAnimationFrame(dkStep) } }
  useEffect(() => { const r = () => { dk.current = null }; window.addEventListener("resize", r); return () => { window.removeEventListener("resize", r); if (dk.current) cancelAnimationFrame(dk.current.raf) } }, [])

  // click = select, double-click (or tap, or Enter) = open
  const act = (id: string, open: () => void) => (e: React.MouseEvent) => { if (selected !== id) sfx("tink"); setSelected(id); if (coarse || e.detail !== 1) open() }

  const icons: { id: string; label: string; art: ReactNode; open: () => void; cat?: string }[] = [
    // tools in the PDF & files group sit on the desktop as direct icons (no folder)
    ...tools.map((it, i) => ({ it, i })).filter(({ it }) => it.cat === "files").map(({ it, i }) => ({ id: "tool:" + i, label: it.name, art: <img src="/img/icons/pdf.png" alt="" className="mac-fold" draggable={false} />, open: () => onOpenTool(i, null) })),
    ...cats.filter((c) => c[0] !== "all" && c[0] !== "files").map(([id, label]) => ({ id: "f:" + id, label, art: <FolderArt className="mac-fold" />, open: () => openWin("folder", id), cat: id })),
    { id: "projects", label: "Things I built", art: <FolderArt className="mac-fold" />, open: () => openWin("projects") },
    { id: "skills", label: "Skills", art: <FolderArt className="mac-fold" />, open: () => openWin("skills") },
  ]

  const ToolGrid = ({ cat, q = "" }: { cat: string; q?: string }) => {
    const list = tools.map((it, i) => ({ it, i })).filter(({ it }) => it.cat === cat && (!q || (it.name + " " + it.desc).toLowerCase().includes(q)))
    return (
      <div className="mw-grid">
        {list.map(({ it, i }) => (
          <div key={it.name + i} className="mw-fwrap">
            <button className="mw-file" aria-haspopup="dialog" onClick={(e) => { if (selected !== "t" + i) sfx("tink"); setSelected("t" + i); if (coarse || e.detail !== 1) onOpenTool(i, e.currentTarget) }} data-sel={selected === "t" + i || undefined} title={it.desc}>
              <span className="mw-tile"><ToolIcon kind={it.icon} className="w-14 h-14" /></span>
              <span className="mw-flabel">{it.name}</span>
            </button>
            <button className="mw-star" aria-pressed={toolMarked(it.name)} aria-label={(toolMarked(it.name) ? "Remove bookmark: " : "Bookmark ") + it.name} onClick={() => toggleToolBm(it.name)}>{toolMarked(it.name) ? "★" : "☆"}</button>
          </div>
        ))}
        {list.length === 0 && <p className="mw-empty">{q ? "No matches." : "Nothing here yet."}</p>}
      </div>
    )
  }

  const body = (w: Win): ReactNode => {
    if (w.kind === "folder" && !w.cat) w = { ...w, cat: "nepali" }
    switch (w.kind) {
      case "folder": {
        const cur = w.cat || "all"
        const label = cur === "projects" ? "Things I built" : cur === "skills" ? "Skills" : cur === "notes" ? "Notes" : cats.find((c) => c[0] === cur)?.[1] ?? "Tools"
        const jump = (c: string, push = true) => {
          sfx("tink"); setFQ("")
          if (push) setFHist((h) => { const st = [...(h.st.length ? h.st.slice(0, h.i + 1) : [cur]), c]; return { st, i: st.length - 1 } })
          setWins((ws) => ws.map((o) => (o.id === w.id ? { ...o, cat: c } : o)))
        }
        const canBack = fHist.i > 0, canFwd = fHist.i < fHist.st.length - 1
        const step = (d: number) => { const i = fHist.i + d; if (i < 0 || i >= fHist.st.length) return; setFHist({ ...fHist, i }); jump(fHist.st[i], false) }
        const side: [string, string][] = cats.filter((c) => c[0] !== "all").map((c) => [c[0], c[1]])
        const q = fQ.trim().toLowerCase()
        const items = tools.map((it, i) => ({ it, i })).filter(({ it }) => (cur === "all" || it.cat === cur) && (!q || (it.name + " " + it.desc).toLowerCase().includes(q)))
        const isTools = !["projects", "skills", "notes"].includes(cur)
        const SideBtn = ({ id, l }: { id: string; l: string }) => <button data-on={cur === id || undefined} onClick={() => jump(id)}><FolderArt className="fi-ico" />{l}</button>
        return (
          <div className="fi">
            <nav className="fi-side" aria-label="Finder sidebar">
              <small>Tools</small>
              {side.map(([id, l]) => <SideBtn key={id} id={id} l={l} />)}
              <small>Places</small>
              <SideBtn id="projects" l="Things I built" /><SideBtn id="skills" l="Skills" />
              <button onClick={() => openWin("notes")}><DocArt kind="notes" />Notes</button>
            </nav>
            <div className="fi-main">
              <div className="fi-tool">
                <span className="fi-nav"><button disabled={!canBack} onClick={() => step(-1)} aria-label="Back">‹</button><button disabled={!canFwd} onClick={() => step(1)} aria-label="Forward">›</button></span>
                <b>{label}</b>
                <span className="fi-view" role="group" aria-label="View">
                  <button aria-pressed={fView === "grid"} onClick={() => setFView("grid")} aria-label="Icons">▦</button>
                  <button aria-pressed={fView === "list"} onClick={() => setFView("list")} aria-label="List">☰</button>
                </span>
                {isTools && <input className="fi-q" value={fQ} onChange={(e) => setFQ(e.target.value)} placeholder="Search" aria-label="Search this folder" />}
              </div>
              <div className="fi-body">
                {!isTools ? body({ ...w, kind: cur as Kind }) : fView === "grid" ? <ToolGrid cat={cur} q={q} /> : (
                  <table className="fi-list"><thead><tr><th>Name</th><th>Kind</th></tr></thead><tbody>
                    {items.map(({ it, i }) => (
                      <tr key={it.name + i} data-sel={selected === "t" + i || undefined} onClick={(e) => { if (selected !== "t" + i) sfx("tink"); setSelected("t" + i); if (coarse || e.detail !== 1) onOpenTool(i, e.currentTarget as HTMLElement) }}>
                        <td><ToolIcon kind={it.icon} className="w-7 h-7" />{it.name}</td><td>{it.desc}</td>
                      </tr>
                    ))}
                  </tbody></table>
                )}
              </div>
              <div className="fi-status">
                <span className="fi-path">Tools › {label}</span>
                <span>{isTools ? `${items.length} ${items.length === 1 ? "item" : "items"}` : ""}</span>
              </div>
            </div>
          </div>
        )
      }
      case "contacts": {
        const links = [...p.workLinks, ...content.socialLinks.map((l) => ({ label: l.label, url: l.url }))]
        const act = [["mail", "mailto:" + content.contact.email, "✉"], ["website", "https://shushant.com.np", "◎"], ...links.slice(0, 2).map((l) => [l.label.toLowerCase(), l.url, "↗"])]
        return (
          <div className="ct">
            <span className="ct-av" aria-hidden="true">SS</span>
            <h2>Shushant Sigdel</h2>
            <p className="ct-role">Program Manager &amp; Hobby Developer</p>
            <div className="ct-acts">
              {act.map(([l, u, g]) => <a key={l + u} href={u} {...(u.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}><span aria-hidden="true">{g}</span>{l}</a>)}
            </div>
            <dl>
              <dt>based in</dt><dd>Kathmandu, Nepal</dd>
              <dt>focus</dt><dd>Tiny tools, Nepali dates and address data</dd>
              <dt>email</dt><dd><a href={"mailto:" + content.contact.email}>{content.contact.email}</a></dd>
              {links.map((l) => <><dt key={"k" + l.url}>{l.label.toLowerCase()}</dt><dd key={"v" + l.url}><a href={l.url} target="_blank" rel="noopener noreferrer">{l.url.replace(/^https?:\/\/(www\.)?/, "")}</a></dd></>)}
            </dl>
          </div>
        )
      }
      case "terminal":
        return <TerminalApp tools={tools} projects={content.projects} skills={content.skills} posts={posts} email={content.contact.email} onOpenTool={(i) => onOpenTool(i)} setTheme={(t) => { if (t !== p.theme) p.onToggleTheme({ clientX: window.innerWidth / 2, clientY: 40 } as React.MouseEvent) }} onOpenWindow={(k) => openWin(k)} />
      case "mail":
        return <MailApp to={content.contact.email} />
      case "settings":
        return <SettingsApp theme={p.theme} onTheme={(t, e) => { if (t !== p.theme) p.onToggleTheme(e) }} wallpapers={WALLPAPERS} wallpaper={wpId} onWallpaper={(id) => { setWpId(id); try { localStorage.setItem("wallpaper", id) } catch {} }} sound={p.chimes} onSound={(on) => { if (on !== p.chimes) p.onToggleChimes() }} />
      case "projects":
        return (
          <div className="mw-list">
            {content.projects.map((pr) => (
              <article key={pr.title} className="mw-card">
                <p className="mw-eyebrow">{pr.category}</p>
                <h3>{pr.link ? <a href={pr.link} target="_blank" rel="noopener noreferrer" className="mac-link">{pr.title} ↗</a> : pr.title}</h3>
                <p>{pr.desc}</p>
                <p className="mw-tags">{pr.tags}</p>
                {pr.story && <details><summary>The story</summary><p className="whitespace-pre-line">{pr.story}</p></details>}
              </article>
            ))}
            <a href="https://github.com/en-shushant" target="_blank" rel="noopener noreferrer" className="mac-btn">All on GitHub ↗</a>
          </div>
        )
      case "notes": {
        const cur = noteSel === "new" ? null : feed.find((x) => x.id === noteSel) ?? feed[0]
        return (
          <div className="nt">
            <aside className="nt-list" aria-label="Notes">
              <div className="nt-bar"><b>Notes</b><button onClick={() => { sfx("tink"); setNoteSel("new") }} aria-label="New note" title="New note">✎</button></div>
              <ul>
                {feed.map((x) => (
                  <li key={x.id}><button data-on={cur?.id === x.id || undefined} onClick={() => { sfx("tink"); setNoteSel(x.id) }}>
                    <b>{x.ttl || "New note"}</b><span><time>{fmtDate(x.date)}</time> {x.body.replace(/\s+/g, " ").slice(0, 40)}</span>
                  </button></li>
                ))}
                {feed.length === 0 && <li className="nt-empty">No notes yet</li>}
              </ul>
              <p className="nt-priv">Your notes stay in this browser only.</p>
            </aside>
            <section className="nt-page">
              {cur === null || (noteSel === "new") ? (
                <form onSubmit={addMine}>
                  <p className="nt-date">New note</p>
                  <input className="nt-title" autoFocus value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} maxLength={80} placeholder="Title" aria-label="Note title" />
                  <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} placeholder="Write your note…" aria-label="Note body" onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) addMine(e) }} />
                  <div className="nt-foot"><button type="submit" className="mac-btn" disabled={!draft.trim() && !draftTitle.trim()}>Done</button></div>
                </form>
              ) : cur ? (
                <>
                  <p className="nt-date">{fmtDate(cur.date)}{cur.own ? " · private to you" : ""}</p>
                  <h3>{cur.ttl}</h3>
                  <p className="nt-text whitespace-pre-line"><Linkified text={cur.body} /></p>
                  {cur.own && <div className="nt-foot"><button className="mac-btn ghost" onClick={() => { sfx("close"); setMine((l) => l.filter((o) => o.id !== cur.id)); setNoteSel("") }}>Delete note</button></div>}
                </>
              ) : null}
            </section>
          </div>
        )
      }
      case "skills":
        return (
          <div className="mw-grid mw-grid-wide">
            {content.skills.map((s, i) => (
              <div key={s.name} className="mw-skill"><span className="mw-tile"><ToolIcon kind={SKILL_ICONS[i % SKILL_ICONS.length]} className="w-14 h-14" /></span><div><b>{s.name}</b><span>{s.desc}</span></div></div>
            ))}
          </div>
        )
      case "bookmarks":
        return (
          <div className="mw-bm">
            <form onSubmit={addUrlBm} className="mw-bm-form">
              <input value={bmTitle} onChange={(e) => setBmTitle(e.target.value)} placeholder="Title (optional)" aria-label="Bookmark title" maxLength={80} />
              <input value={bmUrl} onChange={(e) => { setBmUrl(e.target.value); setBmErr("") }} placeholder="Web address, e.g. nepalipatro.com.np" aria-label="Bookmark address" inputMode="url" autoCapitalize="off" autoCorrect="off" />
              <input value={bmIcon} onChange={(e) => setBmIcon(e.target.value)} placeholder="Icon: emoji or image link (optional)" aria-label="Bookmark icon" maxLength={300} />
              <button type="submit" className="mac-btn">Add</button>
            </form>
            {bmErr && <p className="mw-bm-err" role="alert">{bmErr}</p>}
            {bms.length === 0 && <p className="mw-empty">No bookmarks yet. Add a web address above, or tap the ☆ on any tool to save it here.</p>}
            <ul className="mw-bm-list">
              {bms.map((b) => {
                const ti = b.tool ? tools.findIndex((t) => t.name === b.tool) : -1
                const t = ti >= 0 ? tools[ti] : undefined
                let host = ""
                try { host = b.url ? new URL(b.url).hostname.replace(/^www\./, "") : "" } catch {}
                return (
                  <li key={b.id}>
                    {b.url ? (
                      <a className="mw-bm-row" href={b.url} target="_blank" rel="noopener noreferrer" onClick={() => sfx("pop")}>
                        <Favicon host={host} icon={b.icon} />
                        <span><b>{b.title}</b><small>{host}</small></span>
                      </a>
                    ) : t ? (
                      <button className="mw-bm-row" onClick={(e) => onOpenTool(ti, e.currentTarget)}>
                        <span className="mw-bm-ico"><ToolIcon kind={t.icon} className="w-9 h-9" /></span>
                        <span><b>{b.title}</b><small>Tool</small></span>
                      </button>
                    ) : (
                      <div className="mw-bm-row off"><span className="mw-bm-fav" aria-hidden="true">?</span><span><b>{b.title}</b><small>No longer available</small></span></div>
                    )}
                    <button className="mw-bm-del" aria-label={"Delete bookmark " + b.title} onClick={() => { sfx("close"); setBms((l) => l.filter((x) => x.id !== b.id)) }}>✕</button>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      case "about":
        return (
          <div className="mw-about">
            <h2>Namaste. I make <mark>tiny tools</mark> for real life.</h2>
            {content.hero.paragraphs.map((t, i) => <p key={i}>{t}</p>)}
            <div className="mw-today"><TodayCard onOpen={p.onOpenCalendar} /></div>
            <ul className="mw-belt">{p.belt.map((b) => <li key={b}>{b}</li>)}</ul>
            <div className="mw-links">
              <a className="mac-btn" href={"mailto:" + content.contact.email}>{content.contact.email}</a>
              {[...p.workLinks, ...content.socialLinks.map((l) => ({ label: l.label, url: l.url }))].map((l) => <a key={l.url} className="mac-btn ghost" href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}
            </div>
            <p className="mw-fine">© {new Date().getFullYear()} Shushant Sigdel. Press <kbd>⌘K</kbd> or <kbd>/</kbd> to search every tool.</p>
          </div>
        )
    }
  }

  return (
    <div ref={rootRef} className={"mac" + (refract ? " lg-refract" : "") + (glx ? " glx" : "")} onPointerDown={(e) => { const t = e.target as HTMLElement; if (!t.closest(".mac-menu, .mac-appname, .mac-bar-item, .mac-bar-btn")) setMenu(""); if (!t.closest(".mac-pop, .mac-icon")) setPop(null); if (!t.closest(".mac-icon, .mw")) setSelected("") }}>
      <div className="mac-photo" aria-hidden="true" style={{ background: wallpaper.css, backgroundColor: "#0a1330" }} />
      <LensFilter />
      <GlassLayers src={wallpaper.src} onReady={setGlx} />
      <DoodleDefs />

      {/* menu bar */}
      <header className="mac-bar">
        <div className="mac-bar-l">
          <button className="mac-appname mac-logo" aria-haspopup="menu" aria-expanded={menu === "apple"} onClick={() => { sfx("tink"); setMenu(menu === "apple" ? "" : "apple") }} onMouseEnter={() => menu && setMenu("apple")} aria-label="shushant menu">
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M2 19 9.5 6l3.4 5.8L15 9l7 10Z" fill="currentColor" /></svg>
          </button>
          <strong className="mac-appname">{activeWin ? titleOf(activeWin) : "Finder"}</strong>
          {(["File", "Edit", "View", "Go", "Window", "Help"] as const).map((m) => (
            <button key={m} className={"mac-bar-item mac-bar-hide" + (menu === m ? " on" : "")} aria-haspopup="menu" aria-expanded={menu === m} onClick={() => { sfx("tink"); setMenu(menu === m ? "" : m) }} onMouseEnter={() => menu && setMenu(m)}>{m}</button>
          ))}
        </div>
        <div className="mac-bar-r">
          {battery !== null && <span className="mac-bar-hide mac-bat" aria-label={"Battery " + battery + " percent"}>{battery}%<i><b style={{ width: battery + "%" }} /></i></span>}
          <button className="mac-bar-btn" onClick={() => { sfx("spot"); setSpot(true); setQ(""); setSel(0) }} aria-label="Search tools">
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2.2" /><path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
          </button>
          <button className="mac-bar-btn" aria-haspopup="menu" aria-expanded={menu === "cc"} aria-label="Control Centre" onClick={() => { sfx("tink"); setMenu(menu === "cc" ? "" : "cc") }}>
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="3" y="6" width="18" height="5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="16.5" cy="8.5" r="1.6" fill="currentColor" /><rect x="3" y="14" width="18" height="5" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="7.5" cy="16.5" r="1.6" fill="currentColor" /></svg>
          </button>
          <span className="mac-clock" suppressHydrationWarning>{clock}</span>
        </div>
        {menu && (() => {
          type It = [string, () => void] | "-"
          const close = (fn: () => void) => () => { setMenu(""); fn() }
          const first = cats.find((c) => c[0] !== "all")?.[0]
          const m: Record<string, It[]> = {
            apple: [["About Shushant", () => openWin("about")], "-", ["System Settings…", () => openWin("settings")], "-", ["Say hello…", () => openWin("mail")]],
            File: [["New Finder Window", () => openWin("folder", first)], ["New Terminal", () => openWin("terminal")], "-", ["Close Window", () => activeWin && setWins((ws) => ws.filter((x) => x.id !== activeWin.id))]],
            Edit: [["Search Tools…", () => { sfx("spot"); setSpot(true); setQ(""); setSel(0) }]],
            View: [[p.theme === "dark" ? "Light Appearance" : "Dark Appearance", () => p.onToggleTheme({ clientX: window.innerWidth / 2, clientY: 20 } as React.MouseEvent)], [activeWin?.max ? "Exit Full Size" : "Enter Full Size", () => activeWin && setWins((ws) => ws.map((o) => (o.id === activeWin.id ? { ...o, max: !o.max } : o)))]],
            Go: [...cats.filter((c) => c[0] !== "all").map(([id, l]): It => [l, () => openWin("folder", id)]), "-", ["Things I built", () => openWin("projects")], ["Skills", () => openWin("skills")], ["Bench notes", () => openWin("notes")]],
            Window: wins.length ? wins.map((w): It => [(w.id === activeId ? "✓ " : "") + titleOf(w), () => focusWin(w.id)]) : [["No windows open", () => {}]],
            Help: [["Terminal commands", () => openWin("terminal")], ["Keyboard: ⌘K or / to search", () => { setSpot(true); setQ(""); setSel(0) }]],
            cc: [[p.theme === "dark" ? "☀︎  Light appearance" : "☾  Dark appearance", () => p.onToggleTheme({ clientX: window.innerWidth - 40, clientY: 20 } as React.MouseEvent)], [p.chimes ? "Sound effects: on" : "Sound effects: off", p.onToggleChimes], ["Wallpaper…", () => openWin("settings")]],
          }
          const items = m[menu] ?? []
          const left: Record<string, string> = { apple: "0px", File: "86px", Edit: "128px", View: "170px", Go: "216px", Window: "250px", Help: "306px" }
          return (
            <div className={"mac-menu" + (menu === "cc" ? " cc" : "")} role="menu" style={menu === "cc" ? undefined : { left: left[menu] ?? "0px" }}>
              {items.map((it, i) => it === "-" ? <hr key={i} /> : <button key={i} role="menuitem" onClick={close(it[1])}>{it[0]}</button>)}
            </div>
          )
        })()}
      </header>

      <ClockWidget />
      <div className="mac-widgets">
        <CalendarWidget onOpen={(el) => p.onOpenCalendar(el)} />
        {bms.length > 0 && (
          <div className="mac-widget mac-bmw" data-glass="under">
            <button className="mac-bmw-head" onClick={() => openWin("bookmarks")}>Bookmarks<span>{bms.length}</span></button>
            <ul>
              {bms.map((b) => {
                const ti = b.tool ? tools.findIndex((t) => t.name === b.tool) : -1
                const t = ti >= 0 ? tools[ti] : undefined
                let host = ""
                try { host = b.url ? new URL(b.url).hostname.replace(/^www\./, "") : "" } catch {}
                if (!b.url && !t) return null
                return (
                  <li key={b.id}>
                    {b.url ? (
                      <a href={b.url} target="_blank" rel="noopener noreferrer" onClick={() => sfx("pop")}><Favicon host={host} icon={b.icon} /><span>{b.title}</span></a>
                    ) : (
                      <button onClick={(e) => onOpenTool(ti, e.currentTarget)}><ToolIcon kind={t!.icon} className="w-14 h-14" /><span>{b.title}</span></button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        )}
        <div className="mac-widget mac-todo" data-glass="under">
          <div className="mac-todo-head">To-do<span>{todos.filter((t) => !t.done).length} left</span></div>
          <ul>
            {todos.map((t) => (
              <li key={t.id} data-done={t.done || undefined}>
                <label><input type="checkbox" checked={t.done} onChange={() => { sfx("tink"); setTodos((l) => l.map((o) => (o.id === t.id ? { ...o, done: !o.done } : o))) }} /><span>{t.text}</span></label>
                <button aria-label={"Delete " + t.text} onClick={() => { sfx("close"); setTodos((l) => l.filter((o) => o.id !== t.id)) }}>✕</button>
              </li>
            ))}
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); const t = todoIn.trim().slice(0, 120); if (!t || todos.length >= 100) return; sfx("pop"); setTodos((l) => [...l, { id: "d" + Date.now(), text: t, done: false }]); setTodoIn("") }}>
            <input value={todoIn} onChange={(e) => setTodoIn(e.target.value)} placeholder="Add a task…" aria-label="Add a task" maxLength={120} />
          </form>
        </div>
      </div>

      <button className="mac-widget mac-mbw" data-glass="under" onClick={() => openWin("notes")} aria-label="Open Notes">
        <span className="mac-mbw-head"><b>Notes</b><span>{feed.length}</span></span>
        {feed.slice(0, 3).map((x) => (
          <span key={x.id} className="mac-mbw-row"><span className="mb-av">{x.own ? "Y" : "S"}</span><span><small>{fmtDate(x.date)}</small>{x.text.split("\n")[0].slice(0, 70)}</span></span>
        ))}
        {feed.length === 0 && <span className="mac-mbw-row">No posts yet</span>}
      </button>

      {/* desktop icons */}
      <nav className="mac-icons" aria-label="Desktop">
        {icons.map((ic) => (
          <button key={ic.id} className="mac-icon" data-sel={selected === ic.id || undefined} onClick={(e) => {
            if (ic.cat) {
              setSelected(ic.id)
              if (e.detail >= 2) { setPop(null); ic.open(); return }
              if (pop && pop.cat === ic.cat) { setPop(null); return }
              sfx("tink")
              const r = e.currentTarget.getBoundingClientRect()
              setPopPos(null); setPop({ cat: ic.cat, r: { left: r.left, right: r.right, top: r.top, bottom: r.bottom } })
              return
            }
            setPop(null); act(ic.id, ic.open)(e)
          }}>
            <span className="mac-icon-art">{ic.art}</span>
            <span className="mac-icon-label">{ic.label}</span>
          </button>
        ))}
      </nav>

      {/* windows */}
      {wins.map((w) => (
        <Frame
          key={w.id}
          win={w}
          title={titleOf(w)}
          active={w.id === activeId}
          narrow={narrow}
          onFocus={() => focusWin(w.id)}
          onClose={() => { sfx("close"); setWins((ws) => ws.filter((x) => x.id !== w.id)) }}
          onMove={(x, y) => setWins((ws) => ws.map((o) => (o.id === w.id ? { ...o, x, y } : o)))}
          onMax={() => setWins((ws) => ws.map((o) => (o.id === w.id ? { ...o, max: !o.max } : o)))}
        >
          {body(w)}
        </Frame>
      ))}

      {pop && (() => {
        const list = tools.map((it, i) => ({ it, i })).filter(({ it }) => it.cat === pop.cat)
        return (
          <div ref={popRef} data-glass="over" className={"mac-pop side-" + (popPos?.side ?? "l")} role="menu" aria-label={cats.find((c) => c[0] === pop.cat)?.[1]} style={{ left: popPos?.left ?? 0, top: popPos?.top ?? 0, visibility: popPos ? "visible" : "hidden", ["--arrow" as string]: (popPos?.arrow ?? 20) + "px" }}>
            <div className="mac-pop-head">{cats.find((c) => c[0] === pop.cat)?.[1]}<span>{list.length}</span></div>
            <ul>
              {list.map(({ it, i }) => (
                <li key={it.name + i}>
                  <button role="menuitem" onClick={(e) => { setPop(null); onOpenTool(i, e.currentTarget) }}>
                    <ToolIcon kind={it.icon} className="w-7 h-7" />
                    <span>{it.name}</span>
                  </button>
                </li>
              ))}
            </ul>
            <button className="mac-pop-open" onClick={() => { const c = pop.cat; setPop(null); openWin("folder", c) }}>Open in window</button>
          </div>
        )
      })()}

      {/* dock */}
      <div className="mac-dock-wrap">
        <div className="mac-dock" ref={dockRef} onPointerMove={magnify} onPointerLeave={unmagnify} role="toolbar" aria-label="Dock">
          {([
            ["finder", "Finder", () => openWin("folder", "nepali"), "folder"],
            ["bookmarks", "Safari", () => openWin("bookmarks"), "bookmarks"],
            ["contacts", "Contacts", () => openWin("contacts"), "contacts"],
            ["about", "Read Me", () => openWin("about"), "about"],
            ["notes", "Notes", () => openWin("notes"), "notes"],
            ["terminal", "Terminal", () => openWin("terminal"), "terminal"],
            ["mail", "Mail", () => openWin("mail"), "mail"],
            ["calendar", "Calendar", () => p.onOpenCalendar(), ""],
            ["settings", "System Settings", () => openWin("settings"), "settings"],
          ] as const).map(([k, label, fn, wk]) => (
            <button key={k} data-dk className="mac-dk" onClick={fn} aria-label={label}>
              <span className="mac-dk-tip">{label}</span>
              <DockTile kind={k} day={day} />
              {wk && wins.some((w) => w.kind === wk) && <i className="mac-dk-dot" />}
            </button>
          ))}
          <span className="mac-dk-sep" />
          <a data-dk className="mac-dk" href="https://github.com/en-shushant" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><span className="mac-dk-tip">GitHub</span><DockTile kind="github" /></a>
          <button data-dk className="mac-dk" aria-label="Trash" onClick={() => { sfx("close"); setTrashMsg(true); setTimeout(() => setTrashMsg(false), 2200) }}><span className="mac-dk-tip">{trashMsg ? "Nothing to throw away here" : "Trash"}</span><DockTile kind="trash" /></button>
        </div>
      </div>

      {/* spotlight */}
      {spot && (
        <div className="mac-spot" onPointerDown={(e) => { if (e.target === e.currentTarget) setSpot(false) }}>
          <div className="mac-spot-box" role="dialog" aria-label="Search tools">
            <input
              autoFocus
              value={q}
              onChange={(e) => { setQ(e.target.value); setSel(0) }}
              placeholder="Spotlight Search: tax, preeti, calendar"
              aria-label="Search tools"
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(spotRes.length - 1, s + 1)) }
                if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)) }
                if (e.key === "Enter" && spotRes[sel]) { setSpot(false); onOpenTool(spotRes[sel].i) }
              }}
            />
            {spotRes.length > 0 && (
              <ul>
                {spotRes.map(({ it, i }, n) => (
                  <li key={it.name + i}>
                    <button data-on={n === sel || undefined} onMouseEnter={() => setSel(n)} onClick={() => { setSpot(false); onOpenTool(i) }}>
                      <span className="mw-tile sm"><ToolIcon kind={it.icon} className="w-9 h-9" /></span>
                      <span><b>{it.name}</b><small>{it.desc}</small></span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {spotRes.length === 0 && <p className="mw-empty">No results. Tell me what you need and I might build it.</p>}
          </div>
        </div>
      )}
    </div>
  )
}
