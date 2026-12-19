'use client'

import { useEffect, useMemo, useState } from "react"
import { bsToAd, ENGLISH_MONTHS, NEPALI_MONTHS, WEEKDAYS, BS_MIN_YEAR, BS_MAX_YEAR } from "./bsCalendar"
import { btnCls, btnOnCls, inputCls, Tag } from "./toolUi"
import { dayInfo, type Bs, HAS_MITI, loadMonth, type MitiDay, monthGrid, todayBs, upcoming } from "./miti"

const NP_MONTHS = ["वैशाख", "जेठ", "असार", "श्रावण", "भदौ", "आश्विन", "कार्तिक", "मंसिर", "पौष", "माघ", "फाल्गुन", "चैत्र"]
const NP_WD_SHORT = ["आइत", "सोम", "मङ्गल", "बुध", "बिही", "शुक्र", "शनि"]
const NP_WD_FULL = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"]
const dg = (n: number | string) => String(n).replace(/\d/g, (c) => "०१२३४५६७८९"[+c])
const rel = (n: number, np: boolean) =>
  np ? (n === 0 ? "आज" : n === 1 ? "भोलि" : `${dg(n)} दिनमा`) : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `in ${n} days`

export default function MitiCalendar() {
  const [today, setToday] = useState<Bs | null>(null)
  const [view, setView] = useState({ year: 2083, month: 1 })
  const [sel, setSel] = useState<number | null>(null)
  const [data, setData] = useState<MitiDay[]>([])
  const [soonAll, setSoonAll] = useState<Awaited<ReturnType<typeof upcoming>>>([])
  const [holidaysOnly, setHolidaysOnly] = useState(false)
  const [np, setNp] = useState(true)
  const mName = (m: number) => (np ? NP_MONTHS[m - 1] : NEPALI_MONTHS[m - 1])
  const num = (n: number | string) => (np ? dg(n) : String(n))
  const soon = (holidaysOnly ? soonAll.filter((u) => u.holiday) : soonAll).slice(0, 8)

  useEffect(() => {
    const t = todayBs()
    if (t) { setToday(t); setView({ year: t.year, month: t.month }); setSel(t.day); upcoming(t).then(setSoonAll) }
  }, [])

  useEffect(() => {
    let live = true
    loadMonth(view.year, view.month).then((d) => live && setData(d))
    return () => { live = false }
  }, [view])

  const { lead, days } = useMemo(() => monthGrid(view.year, view.month), [view])
  const adOf = (d: number) => { const r = bsToAd(view.year, view.month, d); return r.ok ? r.date : null }
  const isToday = (d: number) => !!today && today.year === view.year && today.month === view.month && today.day === d
  const info = (d: number) => dayInfo(data, { year: view.year, month: view.month, day: d })
  const holiday = (d: number) => !!info(d)?.e.some((e) => e.h)
  const weekend = (d: number) => [0, 6].includes((lead + d - 1) % 7) // Sunday and Saturday

  const step = (delta: number) => {
    let { year, month } = view
    month += delta
    if (month < 1) { month = 12; year-- } else if (month > 12) { month = 1; year++ }
    if (year < BS_MIN_YEAR || year > BS_MAX_YEAR) return
    setView({ year, month }); setSel(null)
  }

  const selDay = sel ? info(sel) : undefined
  const selAd = sel ? adOf(sel) : null
  const selWeekday = sel ? bsToAd(view.year, view.month, sel) : null
  const adMonthsShown = (() => {
    const a = adOf(1), b = adOf(days)
    if (!a || !b) return ""
    return a.month === b.month ? `${ENGLISH_MONTHS[a.month - 1]} ${a.year}` : `${ENGLISH_MONTHS[a.month - 1]} / ${ENGLISH_MONTHS[b.month - 1]} ${b.year}`
  })()

  return (
    <div className={"w-full " + (np ? "deva" : "")} lang={np ? "ne" : "en"}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <button onClick={() => step(-1)} className={btnCls + " whitespace-nowrap"} aria-label="Previous month">←</button>
          <span className="font-elite text-lg text-[var(--ink)] min-w-[11rem] text-center">{mName(view.month)} {num(view.year)}</span>
          <button onClick={() => step(1)} className={btnCls + " whitespace-nowrap"} aria-label="Next month">→</button>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text2)]">{adMonthsShown}</span>
          {today && <button onClick={() => { setView({ year: today.year, month: today.month }); setSel(today.day) }} className={btnCls}>{np ? "आज" : "Today"}</button>}
          <button onClick={() => setNp((v) => !v)} className={btnCls} lang={np ? "en" : "ne"}>{np ? "English" : "नेपाली"}</button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((w, wi) => (
          <div key={w} className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] py-1">{np ? NP_WD_SHORT[wi] : w.slice(0, 3)}</div>
        ))}
        {Array.from({ length: lead }).map((_, i) => <div key={"p" + i} />)}
        {Array.from({ length: days }, (_, i) => i + 1).map((d) => {
          const ad = adOf(d)
          const hol = holiday(d) || weekend(d)
          return (
            <button
              key={d}
              onClick={() => setSel(d)}
              aria-pressed={sel === d}
              className={
                "relative py-1.5 border text-sm transition-colors " +
                (isToday(d) ? "border-2 border-[var(--blue)] " : "border-transparent hover:border-[var(--blue)] ") +
                (sel === d ? "bg-[var(--tint2)] " : "bg-[var(--card)] ") +
                (hol ? "text-[var(--danger)]" : "text-[var(--ink)]")
              }
            >
              <span className="font-elite text-base leading-none block">{num(d)}</span>
              <span className="text-[10px] text-[var(--text2)] leading-none block mt-0.5">{ad?.day}</span>
            </button>
          )
        })}
      </div>

      {sel && selAd && selWeekday?.ok && (
        <div className="mt-3 px-3 py-2 border border-dashed border-[var(--blue)] bg-[var(--tint)]">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <Tag>{np ? NP_WD_FULL[["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"].indexOf(selWeekday.weekday)] : selWeekday.weekday}</Tag>
            <span className="font-elite text-lg text-[var(--ink)]">{num(sel)} {mName(view.month)} {num(view.year)} {np ? "बि.सं." : "B.S."}</span>
            <span className="text-xs text-[var(--text2)]">{selAd.day} {ENGLISH_MONTHS[selAd.month - 1]} {selAd.year} A.D.</span>
          </div>
          {selDay?.t && (
            <p className="text-xs text-[var(--text2)] mt-1">{np ? "तिथि" : "Tithi"}: <span className="text-[var(--ink)]">{selDay.t}</span>{selDay.te ? ` · ${selDay.te}` : ""}</p>
          )}
          {(sel && ([0, 6].includes((lead + sel - 1) % 7)) && !selDay?.e.some((e) => e.h)) && (
            <p className="text-sm mt-1 text-[var(--danger)]">{np ? "[ बिदा ] साप्ताहिक बिदा" : "[ holiday ] Weekly holiday"}</p>
          )}
          {selDay?.e.map((e, i) => (
            <p key={i} className={"text-sm mt-1 " + (e.h ? "text-[var(--danger)]" : "text-[var(--ink)]")}>
              {e.h ? (np ? "[ बिदा ] " : "[ holiday ] ") : ""}{np && e.np ? e.np : e.n}
              {e.np && e.np !== e.n ? <span className="text-xs text-[var(--text2)]" lang={np ? "en" : "ne"}> · {np ? e.n : e.np}</span> : null}
            </p>
          ))}
        </div>
      )}

      {soonAll.length > 0 && (
        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <Tag>{np ? "आगामी बिदा र विशेष दिन" : "Upcoming holidays and special days"}</Tag>
            <div className="flex gap-2">
              <button onClick={() => setHolidaysOnly(false)} aria-pressed={!holidaysOnly} className={!holidaysOnly ? btnOnCls : btnCls}>{np ? "सबै" : "All"}</button>
              <button onClick={() => setHolidaysOnly(true)} aria-pressed={holidaysOnly} className={holidaysOnly ? btnOnCls : btnCls}>{np ? "बिदा" : "Holidays"}</button>
            </div>
          </div>
          {soon.length === 0 && <p className="text-sm text-[var(--text2)]">{np ? "आगामी महिनाहरूका लागि क्यालेन्डर डाटामा सार्वजनिक बिदा भेटिएन।" : "No public holidays in the calendar data for the coming months."}</p>}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {soon.map((u) => (
              <button
                key={u.offset}
                onClick={() => { setView({ year: u.date.year, month: u.date.month }); setSel(u.date.day) }}
                className={"text-left px-3 py-2 border-2 border-[var(--ink)] hover:bg-[var(--yellow)] hover:text-[#14213d] transition-colors " + (u.holiday ? "bg-[color-mix(in_srgb,var(--red)_22%,var(--card))]" : "bg-[var(--card)]")}
              >
                <span className="block text-[11px] text-[var(--text2)]">{rel(u.offset, np)}</span>
                <span className="block font-elite font-bold text-base text-[var(--ink)]">{num(u.date.day)} {mName(u.date.month)}</span>
                <span className="block text-xs leading-snug mt-0.5">{np && u.titleNp ? u.titleNp : u.title}{u.more ? ` +${num(u.more)}` : ""}</span>
                {u.holiday && <span className="inline-block mt-1 text-[10px] font-bold px-1.5 border-2 border-[var(--ink)] bg-[var(--red)] text-[#14213d]">{np ? "बिदा" : "HOLIDAY"}</span>}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-xs text-[var(--text2)] mt-3">
        Saturdays, Sundays and public holidays are shown in red.{HAS_MITI ? " Holidays come from a published calendar dataset. Tithi from Poush 2083 onward is calculated from the sun and moon, so it can differ from the printed panchang near a tithi change." : " Public holidays and tithi are not added yet."}
      </p>
    </div>
  )
}
