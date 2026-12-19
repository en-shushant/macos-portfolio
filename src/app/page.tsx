"use client"

import { useState, useEffect, useRef } from "react"
import DateConverter from "@/components/DateConverter"
import AddressConverter from "@/components/AddressConverter"
import MitiCalendar from "@/components/MitiCalendar"
import NumberConverter from "@/components/NumberConverter"
import EmiCalculator from "@/components/EmiCalculator"
import SipCalculator from "@/components/SipCalculator"
import AgeCalculator from "@/components/AgeCalculator"
import WordCounter from "@/components/WordCounter"
import FlagsGL from "@/components/FlagsGL"
import MacDesktop, { type DeskContent } from "@/components/MacDesktop"
import PdfSuite from "@/components/PdfSuite"
import PostalCodes from "@/components/PostalCodes"
import { sfxOn, setSfxOn, sfx } from "@/components/sounds"
import VatCalculator from "@/components/VatCalculator"
import IncomeTaxCalculator from "@/components/IncomeTaxCalculator"
import TodayCard from "@/components/TodayCard"
import IpoCalendar from "@/components/IpoCalendar"
import CurrencyConverter from "@/components/CurrencyConverter"
import NepaliTyping from "@/components/NepaliTyping"
import PreetiConverter from "@/components/PreetiConverter"
import UnicodeKeyboard from "@/components/UnicodeKeyboard"
import FancyText from "@/components/FancyText"
import TextToSpeech from "@/components/TextToSpeech"
import SpeechToText from "@/components/SpeechToText"
import DividendCalculator from "@/components/DividendCalculator"
import WeightedAverage from "@/components/WeightedAverage"
import LoanComparison from "@/components/LoanComparison"
import NepseTradeCost from "@/components/NepseTradeCost"
import GpaCalculator from "@/components/GpaCalculator"
import FestivalPlanner from "@/components/FestivalPlanner"
import LandConverter from "@/components/LandConverter"
import SwiftCodes from "@/components/SwiftCodes"
import ToolIcon, { DoodleDefs, SKILL_ICONS } from "@/components/ToolIcon"
import type { Rates } from "@/content/rates"
import type { ComponentType } from "react"
import defaultContent from "@/content/default.json"

// Each built-in tool kind maps to the component that renders it. Tools themselves are content (editable in /admin).
const MANTRA = ["OM", "MANI", "PEY", "MEY", "HUN"]
const GLYPH = ["ཨོཾ", "མ་ཎི", "པད", "མེ", "ཧཱུྃ"]
const flagList = (n: number) => Array.from({ length: n }, (_, i) => <i key={i} data-t={MANTRA[i % 5]} style={{ "--k": i } as React.CSSProperties}><b>{GLYPH[i % 5]}</b></i>)

const TOOL_COMPONENTS = {
  date: DateConverter,
  address: AddressConverter,
  calendar: MitiCalendar,
  numconv: NumberConverter,
  emi: EmiCalculator,
  sip: SipCalculator,
  age: AgeCalculator,
  words: WordCounter,
  vat: VatCalculator,
  tax: IncomeTaxCalculator,
  ipo: IpoCalendar,
  forex: CurrencyConverter,
  unicode: NepaliTyping,
  preeti: PreetiConverter,
  keyboard: UnicodeKeyboard,
  fancy: FancyText,
  tts: TextToSpeech,
  stt: SpeechToText,
  dividend: DividendCalculator,
  wavg: WeightedAverage,
  loans: LoanComparison,
  nepse: NepseTradeCost,
  gpa: GpaCalculator,
  planner: FestivalPlanner,
  land: LandConverter,
  swift: SwiftCodes,
  pdf: PdfSuite,
  postal: PostalCodes,
} as const satisfies Record<string, ComponentType<{ rates?: Rates }>>
type ToolKind = keyof typeof TOOL_COMPONENTS

// Category chips above the tool cards
const TOOL_CATS: Record<string, string> = {
  date: "nepali", calendar: "nepali", age: "nepali", numconv: "nepali", unicode: "nepali", preeti: "nepali", keyboard: "nepali", address: "nepali",
  pdf: "files", postal: "lookup", fancy: "text", tts: "text", stt: "text", words: "text",
  ipo: "money", forex: "money", emi: "money", sip: "money", vat: "money", tax: "money", dividend: "money", wavg: "money", loans: "money", nepse: "money",
  gpa: "life", planner: "life", land: "life",
  swift: "lookup",
}
const CATS: [string, string][] = [["all", "All"], ["nepali", "Nepali & dates"], ["files", "PDF & files"], ["text", "Text & speech"], ["money", "Money & markets"], ["life", "Study & life"], ["lookup", "Lookups"]]

// Colour cycle for project cards
// Sets the CSS variable used for stagger delays
const stag = (i: number) => ({ "--i": i }) as React.CSSProperties

const CARD_COLORS = ["card-green", "card-yellow", "card-blue", "card-red"]

// What the site converts, shown as a static strip under the hero
const BELT = ["VDC to municipality", "B.S. to A.D.", "Preeti to Unicode", "ropani to aana", "NRB rates", "EMI and SIP"]

type Tool = { name: string; desc: string; kind: ToolKind | "embed" | "text"; embed: string }
type Content = typeof defaultContent

type Item = { name: string; desc: string; embed?: string; tool?: ToolKind; icon: string; cat: string }

const toItem = (t: Tool): Item => ({
  name: t.name,
  desc: t.desc,
  tool: t.kind in TOOL_COMPONENTS ? (t.kind as ToolKind) : undefined,
  embed: t.kind === "embed" ? t.embed : undefined,
  icon: t.kind,
  cat: TOOL_CATS[t.kind] ?? "text",
})

// Content is edited in /admin and served from /api/content. The bundled copy is the fallback.
function useContent() {
  const [content, setContent] = useState<Content>(defaultContent)
  useEffect(() => {
    const ctl = new AbortController()
    const timer = setTimeout(() => ctl.abort(), 2500)
    fetch("/api/content", { cache: "no-store", signal: ctl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((c) => {
        if (c && Array.isArray(c.projects) && c.hero && Array.isArray(c.hero.paragraphs)) setContent({ ...defaultContent, ...c })
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer))
    return () => { clearTimeout(timer); ctl.abort() }
  }, [])
  return content
}

const fmtDate = (d: string) => {
  const dt = new Date(d + "T00:00:00")
  return isNaN(+dt) ? d : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

// Turn plain https:// links in a post into clickable links (everything else stays text)
function Linkified({ text }: { text: string }) {
  return (
    <>
      {text.split(/(https?:\/\/[^\s]+)/g).map((part, i) =>
        i % 2 ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="text-[var(--blue-link)] underline break-all">{part}</a>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

export default function Home() {
  const content = useContent()
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [chimes, setChimes] = useState(true)
  useEffect(() => { setChimes(sfxOn()) }, [])
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light")
    // Privacy-friendly visit count: path + referrer only, no cookies. Skipped for your own browser once you've used the admin.
    if (location.hostname === "shushant.com.np" && !localStorage.getItem("noStats") && navigator.doNotTrack !== "1") {
      navigator.sendBeacon("/api/hit", new Blob([JSON.stringify({ p: location.pathname, r: document.referrer })], { type: "text/plain" }))
    }
  }, [])
  const toggleTheme = (e: React.MouseEvent) => {
    const next = theme === "dark" ? "light" : "dark"
    const apply = () => {
      setTheme(next)
      document.documentElement.dataset.theme = next
      try { localStorage.setItem("theme", next) } catch {}
    }
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.style.setProperty("--vx", e.clientX + "px")
      document.documentElement.style.setProperty("--vy", e.clientY + "px")
      doc.startViewTransition(apply)
    } else apply()
  }

  const tabs: Record<string, Item[]> = {
    tools: content.tools.map((t) => toItem(t as Tool)),
    skills: content.skills.map((k, i) => ({ name: k.name, desc: k.desc, icon: SKILL_ICONS[i % SKILL_ICONS.length], cat: "all" })),
  }
  const { projects } = content
  // Footer "Work" column: project links first, then portfolio links, without repeating a URL
  const workLinks: { label: string; url: string }[] = []
  for (const l of [...projects.filter((p) => p.link).map((p) => ({ label: p.title, url: p.link })), ...content.portfolioLinks]) {
    if (!workLinks.some((w) => w.url === l.url)) workLinks.push(l)
  }
  const posts = [...(content.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date))
  const [showAllPosts, setShowAllPosts] = useState(false)
  const [tab, setTab] = useState<keyof typeof tabs>("tools")
  const [selected, setSelected] = useState(0)
  const [cat, setCat] = useState("all")
  const [query, setQuery] = useState("")
  const items = tabs[tab]
  const current: Item = items[selected] ?? items[0] ?? { name: "", desc: "", icon: "text", cat: "all" }
  const q = query.trim().toLowerCase()
  const visible = items
    .map((it, i) => ({ it, i }))
    .filter(({ it }) => tab !== "tools" || ((cat === "all" || it.cat === cat) && (!q || (it.name + " " + it.desc).toLowerCase().includes(q))))

  // Tools open in a modal dialog (native <dialog>: focus trap, Esc to close, inert page behind)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [toolMax, setToolMax] = useState(false)
  const [toolMini, setToolMini] = useState(false)
  const openTool = (i: number, from?: HTMLElement | null) => {
    sfx("pop")
    setSelected(i)
    explicitClose.current = false
    setToolMax(false); setToolMini(false)
    setModalOpen(true)
    const d = dialogRef.current
    d?.showModal()
    // Grow the window out of the thing that was clicked
    if (d && from) {
      const r = d.getBoundingClientRect()
      const f = from.getBoundingClientRect()
      d.style.transformOrigin = `${Math.round(f.left + f.width / 2 - r.left)}px ${Math.round(f.top + f.height / 2 - r.top)}px`
    }
  }
  // The dialog closes only through the close button: Esc and backdrop clicks are ignored
  const explicitClose = useRef(false)
  const openCalendar = (el?: HTMLElement) => {
    const i = tabs.tools.findIndex((t) => t.tool === "calendar")
    if (i < 0) return
    setTab("tools")
    openTool(i, el)
  }
  const findTool = (e: React.MouseEvent) => {
    e.preventDefault()
    setTab("tools")
    setCat("all")
    setTimeout(() => {
      const input = document.getElementById("tool-search") as HTMLInputElement | null
      if (!input) return
      input.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "center" })
      input.focus({ preventScroll: true })
    }, 60)
  }
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches
  // Scroll progress bar and gentle parallax for the hero shapes (CSS reads --p and --sy)
  useEffect(() => {
    if (!document.documentElement.classList.contains("motion-ok")) return
    let raf = 0
    const update = () => {
      raf = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const el = document.documentElement.style
      el.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0))
      el.setProperty("--sy", String(Math.round(window.scrollY)))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); if (raf) cancelAnimationFrame(raf) }
  }, [])

  // Scroll reveals: add .in once an element scrolls into view (CSS does the animating)
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.in)"))
    if (!els.length) return
    if (!("IntersectionObserver" in window) || !document.documentElement.classList.contains("motion-ok")) {
      els.forEach((el) => el.classList.add("in"))
      return
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target) } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [content, tab, showAllPosts])
  const minimizeTool = () => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { closeTool(); return } sfx("close"); setToolMini(true); setTimeout(() => { explicitClose.current = true; dialogRef.current?.close() }, 260) }
  const closeTool = () => { sfx("close"); explicitClose.current = true; dialogRef.current?.close() }

  return (
    <>
      <MacDesktop
        content={content as unknown as DeskContent}
        posts={posts}
        workLinks={workLinks}
        tools={tabs.tools}
        cats={CATS}
        belt={BELT}
        onOpenTool={openTool}
        onOpenCalendar={openCalendar}
        theme={theme}
        onToggleTheme={toggleTheme}
        chimes={chimes}
        onToggleChimes={() => { const n = !chimes; setChimes(n); setSfxOn(n); if (n) sfx("glass") }}
      />
      <dialog
        ref={dialogRef}
        className={"tool-modal" + (toolMax ? " is-max" : "") + (toolMini ? " is-mini" : "")}
        aria-labelledby="tool-modal-title"
        onCancel={(e) => e.preventDefault()}
        onClose={() => {
          // Browsers may still close on a repeated Esc; reopen unless the close button was used
          if (!explicitClose.current) dialogRef.current?.showModal()
          else setModalOpen(false)
        }}
      >
                <div className="flex items-center gap-3 px-5 py-4 border-b-[3px] border-[var(--ink)]">
          <span className="tool-lights">
            <button className="tl tl-r" onClick={closeTool} aria-label="Close tool"><b>✕</b></button>
            <button className="tl tl-y" onClick={minimizeTool} aria-label="Minimise tool"><b>−</b></button>
            <button className="tl tl-g" onClick={() => setToolMax((v) => !v)} aria-label={toolMax ? "Restore tool size" : "Expand tool"} aria-pressed={toolMax}><b>{toolMax ? "↙" : "↗"}</b></button>
          </span>
          <ToolIcon kind={current.icon} className="w-10 h-10 shrink-0" />
          <h3 id="tool-modal-title" className="font-extrabold text-xl md:text-2xl leading-tight tracking-tight flex-1">{current.name}</h3>
        </div>
        <div className="tool-body px-5 py-5">
          {modalOpen && current.tool && (() => { const ToolView: ComponentType<{ rates?: Rates }> = TOOL_COMPONENTS[current.tool]; return <ToolView rates={content.rates as Rates} /> })()}
          {modalOpen && current.embed && (
            <>
              <iframe
                src={current.embed}
                title={current.name}
                loading="lazy"
                className="w-full h-[60vh] bg-[var(--card)] border-2 border-[var(--ink)]"
              />
              <a href={current.embed} target="_blank" rel="noopener noreferrer" className="bracket-link inline-block mt-2 text-xs">
                open in new tab ↗
              </a>
            </>
          )}
          {modalOpen && !current.tool && !current.embed && (
            <p className="text-sm leading-relaxed">{current.desc}</p>
          )}
        </div>
      </dialog>
    </>
  )
}
