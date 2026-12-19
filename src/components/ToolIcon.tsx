import {
  AppWindow, Banknote, Cake, CalendarDays, CalendarRange, CaseSensitive, ChartCandlestick, CircleDollarSign, Code, Database,
  FileStack, FileText, Mailbox, Globe, GraduationCap, HandCoins, Hash, Keyboard, Landmark, Languages, MapPinned, Mic, PartyPopper, Percent,
  PiggyBank, Receipt, Ruler, Scale, ScanText, Sparkles, Ticket, Volume2,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

// Old hand-drawn icons needed shared SVG defs. Kept as a no-op so callers don't change.
export function DoodleDefs() {
  return null
}

const ICONS: Record<string, LucideIcon> = {
  date: CalendarDays,
  calendar: CalendarRange,
  age: Cake,
  numconv: Hash,
  address: MapPinned,
  unicode: Languages,
  preeti: ScanText,
  keyboard: Keyboard,
  fancy: Sparkles,
  tts: Volume2,
  stt: Mic,
  words: CaseSensitive,
  emi: Banknote,
  sip: PiggyBank,
  vat: Percent,
  tax: Receipt,
  ipo: Ticket,
  forex: CircleDollarSign,
  dividend: HandCoins,
  wavg: Scale,
  loans: Landmark,
  nepse: ChartCandlestick,
  gpa: GraduationCap,
  planner: PartyPopper,
  land: Ruler,
  swift: Globe,
  pdf: FileStack,
  postal: Mailbox,
  embed: AppWindow,
  text: FileText,
  code: Code,
  db: Database,
  window: AppWindow,
}

// macOS-style app icons: a gradient squircle with a white glyph. Colour follows the category.
type Grad = [string, string]
const BLUE: Grad = ["#5ac8fa", "#0a84ff"], RED: Grad = ["#ff7a8a", "#ff3b30"], GREEN: Grad = ["#6ee08f", "#29b34a"], ORANGE: Grad = ["#ffd15c", "#ff9500"], PURPLE: Grad = ["#c98bff", "#8e44e0"], FILES: Grad = ["#ff9f7a", "#ff5a36"]
const TILE: Record<string, Grad> = {
  date: BLUE, calendar: BLUE, age: BLUE, numconv: BLUE, address: BLUE, unicode: BLUE, preeti: BLUE, keyboard: BLUE,
  fancy: RED, tts: RED, stt: RED, words: RED,
  emi: GREEN, sip: GREEN, vat: GREEN, tax: GREEN, ipo: GREEN, forex: GREEN, dividend: GREEN, wavg: GREEN, loans: GREEN, nepse: GREEN,
  gpa: ORANGE, planner: ORANGE, land: ORANGE,
  swift: PURPLE, postal: PURPLE, pdf: FILES, code: ["#4a4f5c", "#1c1f27"], db: GREEN, window: BLUE,
}

export const SKILL_ICONS = ["code", "db", "window"]

export default function ToolIcon({ kind, className = "w-12 h-12" }: { kind: string; className?: string }) {
  const Icon = ICONS[kind] ?? FileText
  const [a, b] = TILE[kind] ?? BLUE
  return (
    <span
      aria-hidden="true"
      className={"inline-flex items-center justify-center shrink-0 " + className}
      style={{
        background: `linear-gradient(180deg, ${a}, ${b})`,
        color: "#fff",
        borderRadius: "22.5%",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,.4), inset 0 -1px 0 rgba(0,0,0,.12), 0 1px 3px rgba(0,0,0,.28)",
      }}
    >
      <Icon className="w-[56%] h-[56%]" strokeWidth={1.9} style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,.25))" }} />
    </span>
  )
}
