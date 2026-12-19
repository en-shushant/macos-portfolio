'use client'

import { useEffect, useMemo, useState } from "react"
import { adToBs, ENGLISH_MONTHS, NEPALI_MONTHS, WEEKDAYS } from "./bsCalendar"
import { todayAd } from "./miti"
import { btnCls, btnOnCls, inputCls, Tag } from "./toolUi"

type Offering = {
  type: "ipo" | "fpo" | "auction" | "bond" | "dividend"
  name: string; symbol: string; sector?: string; manager?: string; shareType?: string
  price?: number | null; units?: number | null; amount?: number | null; min?: number | null; max?: number | null
  open?: string; close?: string; ext?: string; openBS?: string; closeBS?: string; closeTime?: string; rating?: string; doc?: string
  coupon?: number | null; maturity?: string
  bidOpen?: string; cutOff?: number | null; closingPrice?: number | null
  fy?: string; cash?: number | null; bonus?: number | null; total?: number | null; bookClose?: string; bookCloseBS?: string; right?: string; rightBookClose?: string
}

const TYPES: { id: Offering["type"]; label: string; letter: string }[] = [
  { id: "ipo", label: "IPO", letter: "I" },
  { id: "fpo", label: "FPO", letter: "F" },
  { id: "auction", label: "Auction", letter: "A" },
  { id: "bond", label: "Bond", letter: "B" },
  { id: "dividend", label: "Dividend / Rights", letter: "D" },
]
const letterOf = (t: Offering["type"]) => TYPES.find((x) => x.id === t)!.letter

const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
const utc = (s: string) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d) }
const daysBetween = (a: string, b: string) => Math.round((utc(b) - utc(a)) / 86400000)
const fmtDate = (s?: string) => {
  if (!s) return ""
  const [y, m, d] = s.split("-").map(Number)
  return `${d} ${ENGLISH_MONTHS[m - 1].slice(0, 3)} ${y}`
}
const rs = (n?: number | null) => (n == null ? "" : "Rs " + n.toLocaleString("en-IN", { maximumFractionDigits: 2 }))
const num = (n?: number | null) => (n == null ? "" : n.toLocaleString("en-IN"))
const pretty = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/workers/i, " workers") : "")

type Status = "open" | "upcoming" | "closed"
const endOf = (o: Offering) => o.ext || o.close || ""
function statusOf(o: Offering, today: string): Status {
  if (!o.open) return "closed"
  if (today < o.open) return "upcoming"
  return today <= endOf(o) ? "open" : "closed"
}

// Closing moment in real time. Nepal is UTC+5:45 and the sites publish times like "5:00 PM".
const NPT = 345 * 60000
function closeMoment(o: Offering): number {
  const d = endOf(o)
  if (!d) return NaN
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec(o.closeTime || "")
  let h = 17, mi = 0
  if (m) { h = +m[1]; mi = +m[2]; const ap = (m[3] || "").toUpperCase(); if (ap === "PM" && h < 12) h += 12; if (ap === "AM" && h === 12) h = 0 }
  return utc(d) + (h * 60 + mi) * 60000 - NPT
}
function countdown(ms: number): string {
  const mins = Math.max(0, Math.floor(ms / 60000))
  const d = Math.floor(mins / 1440), h = Math.floor((mins % 1440) / 60), m = mins % 60
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`
}
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(id)
  }, [active])
  return now
}

// ---- .ics reminder file
const icsDay = (s: string) => s.replace(/-/g, "")
const icsStamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")
const icsEsc = (s: string) => s.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n")
function makeIcs(o: Offering): string {
  const nm = `${o.name}${o.symbol ? ` (${o.symbol})` : ""}`
  const tl = TYPES.find((x) => x.id === o.type)!.label
  const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//shushant.com.np//IPO calendar//EN", "CALSCALE:GREGORIAN"]
  const stamp = icsStamp(Date.now())
  const add = (uid: string, title: string, lines: string[], alarms: string[], desc: string) => {
    out.push("BEGIN:VEVENT", `UID:${uid}@shushant.com.np`, `DTSTAMP:${stamp}`, ...lines, `SUMMARY:${icsEsc(title)}`, `DESCRIPTION:${icsEsc(desc)}`)
    for (const a of alarms) out.push("BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(title)}`, `TRIGGER:${a}`, "END:VALARM")
    out.push("END:VEVENT")
  }
  const info = [o.price != null ? `${rs(o.price)} per unit` : "", o.min != null ? `Apply ${num(o.min)} to ${num(o.max)} units` : "", "Apply at meroshare.cdsc.com.np. Not investment advice."].filter(Boolean).join("\n")
  const key = `${o.type}-${o.symbol || o.name}`.replace(/\s+/g, "-")
  if (o.type === "dividend") {
    if (o.bookClose) add(`${key}-book`, `Book closure: ${nm}`, [`DTSTART;VALUE=DATE:${icsDay(o.bookClose)}`], ["-P1D"], `${nm} book closure date. Hold the shares before this date to qualify.`)
    if (o.rightBookClose) add(`${key}-rbook`, `Rights book closure: ${nm}`, [`DTSTART;VALUE=DATE:${icsDay(o.rightBookClose)}`], ["-P1D"], `${nm} rights book closure.`)
  } else {
    if (o.open) add(`${key}-open`, `${tl} opens: ${nm}`, [`DTSTART;VALUE=DATE:${icsDay(o.open)}`], ["-PT0M"], info)
    const c = closeMoment(o)
    if (!isNaN(c)) add(`${key}-close`, `${tl} closes: ${nm}`, [`DTSTART:${icsStamp(c - 30 * 60000)}`, `DTEND:${icsStamp(c)}`], ["-P1D", "-PT3H"], info)
  }
  out.push("END:VCALENDAR")
  return out.join("\r\n")
}
function downloadIcs(o: Offering) {
  const blob = new Blob([makeIcs(o)], { type: "text/calendar;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url; a.download = `${(o.symbol || o.name).replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-reminders.ics`
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Every date an item puts on the calendar
function events(o: Offering): { date: string; kind: string }[] {
  if (o.type === "dividend") {
    const e: { date: string; kind: string }[] = []
    if (o.bookClose) e.push({ date: o.bookClose, kind: "book closure" })
    if (o.rightBookClose) e.push({ date: o.rightBookClose, kind: "rights book closure" })
    return e
  }
  const e: { date: string; kind: string }[] = []
  if (o.open) e.push({ date: o.open, kind: "opens" })
  if (endOf(o)) e.push({ date: endOf(o), kind: o.ext ? "closes (extended)" : "closes" })
  if (o.type === "auction" && o.bidOpen) e.push({ date: o.bidOpen, kind: "bids open" })
  return e
}

function Card({ o, today }: { o: Offering; today: string }) {
  const t = TYPES.find((x) => x.id === o.type)!
  const st = o.type === "dividend" ? null : statusOf(o, today)
  const left = st === "open" ? daysBetween(today, endOf(o)) : st === "upcoming" ? daysBetween(today, o.open!) : null
  const now = useNow(st === "open")
  const [calc, setCalc] = useState(false)
  const [units, setUnits] = useState<string>(o.min != null ? String(o.min) : "")
  const closeMs = st === "open" ? closeMoment(o) : NaN
  const toClose = closeMs - now
  let tag = st === "open" ? (left === 0 ? "closes today" : left === 1 ? "closes tomorrow" : `${left}d left`) : st === "upcoming" ? (left === 1 ? "opens tomorrow" : `opens in ${left}d`) : st === "closed" ? "closed" : ""
  if (st === "open" && !isNaN(closeMs) && toClose < 36 * 3600000) tag = toClose > 0 ? `closes in ${countdown(toClose)}` : "closing time passed"
  const urgent = st === "open" && !isNaN(closeMs) && toClose < 6 * 3600000
  const canCalc = o.type !== "dividend" && o.price != null
  const u = Math.floor(Number(units.replace(/,/g, "")))
  const uOk = Number.isFinite(u) && u > 0
  const uWarn = uOk && ((o.min != null && u < o.min) || (o.max != null && u > o.max))
  return (
    <div className="px-3 py-2.5 border border-[var(--blue)] bg-[var(--card)]">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className="font-elite text-[10px] px-1.5 py-0.5 border border-[var(--blue)] text-[var(--blue)] uppercase tracking-wider">{t.id === "dividend" ? "div" : t.label}</span>
        <span className="font-elite text-base text-[var(--ink)]">{o.name}</span>
        {o.symbol && <span className="text-xs text-[var(--text2)]">({o.symbol})</span>}
        {tag && <span className={"ml-auto font-elite text-xs " + (st === "open" ? "text-[var(--danger)]" : "text-[var(--blue)]") + (urgent ? " underline decoration-2 underline-offset-2" : "")} aria-live="off">{tag}</span>}
      </div>

      {o.type === "dividend" ? (
        <div className="mt-1 text-xs text-[var(--text2)] leading-relaxed">
          {(o.cash != null || o.bonus != null) && (
            <p>
              Cash <b className="text-[var(--ink)]">{o.cash ?? 0}%</b> · Bonus <b className="text-[var(--ink)]">{o.bonus ?? 0}%</b> · Total <b className="text-[var(--ink)]">{o.total ?? (o.cash ?? 0) + (o.bonus ?? 0)}%</b>
              {o.fy ? ` · FY ${o.fy}` : ""}
            </p>
          )}
          {o.bookClose && <p>Book closure: <b className="text-[var(--ink)]">{fmtDate(o.bookClose)}</b>{o.bookCloseBS ? ` (${o.bookCloseBS} B.S.)` : ""}{daysBetween(today, o.bookClose) >= 0 ? ` · in ${daysBetween(today, o.bookClose)} days` : ""}</p>}
          {o.right && o.right !== "1:0" && <p>Right share: <b className="text-[var(--ink)]">{o.right}</b>{o.rightBookClose ? ` · book closure ${fmtDate(o.rightBookClose)}` : ""}</p>}
        </div>
      ) : (
        <div className="mt-1 text-xs text-[var(--text2)] leading-relaxed">
          <p>
            Opens <b className="text-[var(--ink)]">{fmtDate(o.open)}</b>{o.openBS ? ` (${o.openBS})` : ""} · Closes <b className="text-[var(--ink)]">{fmtDate(endOf(o))}</b>
            {o.closeTime ? ` ${o.closeTime}` : ""}{o.ext ? " (extended)" : ""}
          </p>
          <p>
            {[o.shareType && pretty(o.shareType), o.price != null && `${rs(o.price)} per unit`, o.units != null && `${num(o.units)} units`, o.amount != null && `${rs(o.amount)} total`].filter(Boolean).join(" · ")}
          </p>
          {o.type === "bond" && (o.coupon != null || o.maturity) && <p>{o.coupon != null ? `Coupon ${o.coupon}%` : ""}{o.maturity ? ` · Matures ${fmtDate(o.maturity)}` : ""}</p>}
          {o.type === "auction" && (o.bidOpen || o.cutOff != null || o.closingPrice != null) && (
            <p>{o.bidOpen ? `Bids open ${fmtDate(o.bidOpen)}` : ""}{o.cutOff != null ? ` · Cut-off ${rs(o.cutOff)}` : ""}{o.closingPrice != null ? ` · Closing price ${rs(o.closingPrice)}` : ""}</p>
          )}
          {(o.min != null || o.max != null) && <p>Apply for {num(o.min)} to {num(o.max)} units</p>}
          {(o.manager || o.rating) && <p>{[o.manager && `Manager: ${o.manager}`, o.rating && `Rating: ${o.rating}`].filter(Boolean).join(" · ")}</p>}
        </div>
      )}

      {calc && canCalc && (
        <div className="mt-2 p-2 border border-dashed border-[var(--blue)] text-xs text-[var(--text2)]">
          <label className="flex flex-wrap items-center gap-2">
            <span className="font-elite uppercase tracking-wider text-[10px] text-[var(--blue)]">Units (kitta)</span>
            <input inputMode="numeric" value={units} onChange={(e) => setUnits(e.target.value.replace(/[^\d,]/g, ""))} className="w-24 px-1.5 py-0.5 border border-[var(--blue)] bg-[var(--card)] text-[var(--ink)]" aria-label="Number of units" />
            {o.min != null && <button type="button" onClick={() => setUnits(String(o.min))} className="bracket-link text-[11px]">min {num(o.min)}</button>}
            {o.max != null && <button type="button" onClick={() => setUnits(String(o.max))} className="bracket-link text-[11px]">max {num(o.max)}</button>}
          </label>
          {uOk ? (
            <p className="mt-1.5">
              {num(u)} units × {rs(o.price)} = <b className="text-[var(--ink)]">{rs(u * o.price!)}</b> to keep in your account
              {uWarn && <span className="text-[var(--danger)]"> · outside the allowed {num(o.min)} to {num(o.max)} units</span>}
            </p>
          ) : <p className="mt-1.5">Enter the number of units you plan to apply for.</p>}
          {o.min != null && o.max != null && <p className="mt-0.5">Range: {rs(o.min * o.price!)} (min) to {rs(o.max * o.price!)} (max). Brokers and banks may add a small fee; check yours.</p>}
        </div>
      )}

      <div className="mt-1.5 flex flex-wrap gap-3">
        {canCalc && <button type="button" onClick={() => setCalc((v) => !v)} className="bracket-link text-[11px]" aria-expanded={calc}>{calc ? "hide calculator" : "amount calculator"}</button>}
        {(o.type === "dividend" ? !!(o.bookClose && daysBetween(today, o.bookClose) >= 0) : st !== "closed") && <button type="button" onClick={() => downloadIcs(o)} className="bracket-link text-[11px]">add to calendar</button>}
        {o.doc && <a href={o.doc} target="_blank" rel="noopener noreferrer" className="bracket-link text-[11px]">document ↗</a>}
        {st === "closed" && (o.type === "ipo" || o.type === "fpo") && endOf(o) && daysBetween(endOf(o), today) <= 60 && <a href="https://iporesult.cdsc.com.np" target="_blank" rel="noopener noreferrer" className="bracket-link text-[11px]">check allotment result ↗</a>}
        {st === "open" && o.type !== "auction" && <a href="https://meroshare.cdsc.com.np" target="_blank" rel="noopener noreferrer" className="bracket-link text-[11px]">apply on MeroShare ↗</a>}
      </div>
    </div>
  )
}

export default function IpoCalendar() {
  const [items, setItems] = useState<Offering[] | null>(null)
  const [updated, setUpdated] = useState("")
  const [error, setError] = useState("")
  const [on, setOn] = useState<Set<Offering["type"]>>(new Set(TYPES.map((t) => t.id)))
  const [view, setView] = useState<"list" | "calendar">("list")
  const t = todayAd()
  const today = ymd(t.year, t.month, t.day)
  const [cur, setCur] = useState({ year: t.year, month: t.month })
  const [sel, setSel] = useState<string | null>(today)

  useEffect(() => {
    fetch("/api/offerings")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("The data source is not reachable right now."))))
      .then((d) => { setItems(d.items); setUpdated(d.updated) })
      .catch((e) => setError(e.message || "Could not load the data."))
  }, [])

  const [sector, setSector] = useState("")
  const sectors = useMemo(() => [...new Set((items ?? []).map((o) => o.sector).filter(Boolean) as string[])].sort(), [items])
  const shown = useMemo(() => (items ?? []).filter((o) => on.has(o.type) && (!sector || o.sector === sector)), [items, on, sector])
  const toggle = (id: Offering["type"]) => setOn((p) => { const n = new Set(p); if (n.has(id)) { if (n.size > 1) n.delete(id) } else n.add(id); return n })

  // ---- list sections
  const sections = useMemo(() => {
    const open: Offering[] = [], soon: Offering[] = [], recent: Offering[] = []
    for (const o of shown) {
      if (o.type === "dividend") {
        const dates = [o.bookClose, o.rightBookClose].filter(Boolean) as string[]
        const next = dates.filter((d) => d >= today).sort()[0]
        const last = dates.filter((d) => d < today).sort().reverse()[0]
        if (next && daysBetween(today, next) <= 90) soon.push(o)
        else if (last && daysBetween(last, today) <= 21) recent.push(o)
        continue
      }
      const s = statusOf(o, today)
      if (s === "open") open.push(o)
      else if (s === "upcoming") soon.push(o)
      else if (endOf(o) && daysBetween(endOf(o), today) <= 30) recent.push(o)
    }
    const byDate = (a: Offering, b: Offering) => (a.open || a.bookClose || "").localeCompare(b.open || b.bookClose || "")
    const when = (o: Offering) => o.bookClose && o.bookClose >= today ? o.bookClose : o.rightBookClose || o.bookClose || ""
    soon.sort((a, b) => (a.type === "dividend" || b.type === "dividend" ? when(a).localeCompare(when(b)) : byDate(a, b)) || 0)
    open.sort((a, b) => endOf(a).localeCompare(endOf(b)))
    recent.sort((a, b) => (endOf(b) || b.bookClose || "").localeCompare(endOf(a) || a.bookClose || ""))
    return { open, soon, recent }
  }, [shown, today])

  // ---- calendar
  const byDay = useMemo(() => {
    const m = new Map<string, { o: Offering; kind: string }[]>()
    for (const o of shown) for (const e of events(o)) { const a = m.get(e.date) ?? []; a.push({ o, kind: e.kind }); m.set(e.date, a) }
    return m
  }, [shown])
  const first = new Date(Date.UTC(cur.year, cur.month - 1, 1))
  const lead = first.getUTCDay()
  const dim = new Date(Date.UTC(cur.year, cur.month, 0)).getUTCDate()
  const step = (d: number) => { let { year, month } = cur; month += d; if (month < 1) { month = 12; year-- } else if (month > 12) { month = 1; year++ } setCur({ year, month }); setSel(null) }
  const selEvents = sel ? byDay.get(sel) ?? [] : []

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap gap-1.5">
          {TYPES.map((x) => (
            <button key={x.id} onClick={() => toggle(x.id)} className={on.has(x.id) ? btnOnCls : btnCls} aria-pressed={on.has(x.id)}>{x.label}</button>
          ))}
        </div>
        {sectors.length > 0 && (
          <select value={sector} onChange={(e) => setSector(e.target.value)} className={inputCls + " !w-auto max-w-[11rem] text-xs"} aria-label="Filter by sector">
            <option value="">All sectors</option>
            {sectors.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        )}
        <div className="flex gap-1.5">
          <button onClick={() => setView("list")} className={view === "list" ? btnOnCls : btnCls}>List</button>
          <button onClick={() => setView("calendar")} className={view === "calendar" ? btnOnCls : btnCls}>Calendar</button>
        </div>
      </div>

      {error && <p className="text-[var(--danger)] text-sm" role="alert">{error}</p>}
      {!items && !error && <p className="text-sm text-[var(--text2)]">Loading the latest issues...</p>}

      {items && view === "list" && (
        <div className="space-y-4">
          {([["Open now", sections.open, "Nothing is open for applications right now."], ["Coming up", sections.soon, "Nothing announced for the coming weeks."], ["Recently closed", sections.recent, "Nothing closed recently."]] as const).map(([title, list, empty]) => (
            <div key={title}>
              <Tag>{title} {list.length ? `(${list.length})` : ""}</Tag>
              <div className="mt-1 grid gap-2">
                {list.length ? list.map((o, i) => <Card key={o.type + o.name + o.open + o.bookClose + i} o={o} today={today} />) : <p className="text-xs text-[var(--text2)]">{empty}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {items && view === "calendar" && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <button onClick={() => step(-1)} className={btnCls + " whitespace-nowrap"} aria-label="Previous month">←</button>
              <span className="font-elite text-lg text-[var(--ink)] min-w-[9rem] text-center">{ENGLISH_MONTHS[cur.month - 1]} {cur.year}</span>
              <button onClick={() => step(1)} className={btnCls + " whitespace-nowrap"} aria-label="Next month">→</button>
            </div>
            <button onClick={() => { setCur({ year: t.year, month: t.month }); setSel(today) }} className={btnCls + " whitespace-nowrap"}>Today</button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((w) => <div key={w} className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] py-1">{w.slice(0, 3)}</div>)}
            {Array.from({ length: lead }).map((_, i) => <div key={"p" + i} />)}
            {Array.from({ length: dim }, (_, i) => i + 1).map((d) => {
              const key = ymd(cur.year, cur.month, d)
              const ev = byDay.get(key) ?? []
              const bs = adToBs(cur.year, cur.month, d)
              return (
                <button
                  key={d}
                  onClick={() => setSel(key)}
                  aria-pressed={sel === key}
                  className={"min-h-[3.4rem] p-1 border text-left align-top transition-colors " + (key === today ? "border-2 border-[var(--blue)] " : "border-[color-mix(in_srgb,var(--blue)_25%,transparent)] hover:border-[var(--blue)] ") + (sel === key ? "bg-[var(--tint2)]" : "bg-[var(--card)]")}
                >
                  <span className="flex items-baseline justify-between">
                    <span className="font-elite text-sm text-[var(--ink)]">{d}</span>
                    {bs.ok && <span className="text-[9px] text-[var(--text2)]">{bs.date.day}</span>}
                  </span>
                  <span className="flex flex-wrap gap-0.5 mt-0.5">
                    {ev.slice(0, 4).map((e, i) => (
                      <span key={i} className={"font-elite text-[9px] leading-none px-0.5 py-px border " + (e.kind.startsWith("closes") ? "border-[var(--danger)] text-[var(--danger)]" : "border-[var(--blue)] text-[var(--blue)]")}>{letterOf(e.o.type)}</span>
                    ))}
                    {ev.length > 4 && <span className="text-[9px] text-[var(--text2)]">+{ev.length - 4}</span>}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="text-[11px] text-[var(--text2)] mt-2">Letters: I = IPO, F = FPO, A = auction, B = bond, D = dividend or rights book closure. Blue means an opening or book closure, red means a closing. The small number is the B.S. day.</p>
          {sel && (
            <div className="mt-3">
              <Tag>{fmtDate(sel)}{(() => { const b = adToBs(...(sel.split("-").map(Number) as [number, number, number])); return b.ok ? ` · ${b.date.day} ${NEPALI_MONTHS[b.date.month - 1]} ${b.date.year} B.S.` : "" })()}</Tag>
              <div className="mt-1 grid gap-2">
                {selEvents.length ? selEvents.map((e, i) => (
                  <div key={i}>
                    <p className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-0.5">{e.kind}</p>
                    <Card o={e.o} today={today} />
                  </div>
                )) : <p className="text-xs text-[var(--text2)]">Nothing scheduled on this day.</p>}
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-xs text-[var(--text2)] mt-4">
        Data from <a href="https://nepalipaisa.com" target="_blank" rel="noopener noreferrer" className="underline text-[var(--blue-link)]">nepalipaisa.com</a>
        {updated ? `, refreshed ${new Date(updated).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kathmandu" })} Nepal time` : ""} (updated at most every few hours).
        This is information, not investment advice. Always check the official notice and the closing time before you apply.
      </p>
    </div>
  )
}
