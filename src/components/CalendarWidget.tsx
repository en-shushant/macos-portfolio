'use client'

import { useEffect, useMemo, useState } from "react"
import { adToBs, ENGLISH_MONTHS } from "./bsCalendar"
import { dayInfo, loadMonth, monthGrid, todayAd, todayBs, upcoming, type Bs, type MitiDay } from "./miti"

const NP_MONTHS = ["वैशाख", "जेठ", "असार", "श्रावण", "भदौ", "आश्विन", "कार्तिक", "मंसिर", "पौष", "माघ", "फाल्गुन", "चैत्र"]
const WD = ["आ", "सो", "मं", "बु", "बि", "शु", "श"]
const dg = (n: number | string) => String(n).replace(/\d/g, (c) => "०१२३४५६७८९"[+c])

// Small desktop widget: this month in Bikram Sambat, today ringed in red, holidays and Saturdays in red. Click opens the full calendar.
export default function CalendarWidget({ onOpen }: { onOpen: (el: HTMLElement) => void }) {
  const [today, setToday] = useState<Bs | null>(null)
  const [data, setData] = useState<MitiDay[]>([])
  const [adLabel, setAdLabel] = useState("")
  const [soon, setSoon] = useState<Awaited<ReturnType<typeof upcoming>>>([])

  useEffect(() => {
    const b = todayBs()
    if (!b) return
    setToday(b)
    const a = todayAd()
    const w = adToBs(a.year, a.month, a.day)
    setAdLabel(`${w.ok ? w.weekday + " · " : ""}${a.day} ${ENGLISH_MONTHS[a.month - 1]} ${a.year}`)
    let live = true
    loadMonth(b.year, b.month).then((d) => live && setData(d))
    upcoming(b).then((u) => live && setSoon(u.slice(0, 4)))
    return () => { live = false }
  }, [])

  const grid = useMemo(() => (today ? monthGrid(today.year, today.month) : null), [today])
  if (!today || !grid) return <div className="mac-widget mac-cal" data-glass="under" aria-hidden="true" style={{ minHeight: 420 }} />

  const cells: (number | null)[] = [...Array(grid.lead).fill(null), ...Array.from({ length: grid.days }, (_, i) => i + 1)]
  return (
    <button type="button" className="mac-widget mac-cal" data-glass="under" onClick={(e) => onOpen(e.currentTarget)} aria-label="Open the Nepali calendar">
      <span className="mac-cal-head"><b>{NP_MONTHS[today.month - 1]}</b><span>{dg(today.year)}</span></span>
      <span className="mac-cal-sub">{adLabel}</span>
      <span className="mac-cal-grid" aria-hidden="true">
        {WD.map((w, i) => <i key={w} className={"wd" + (i === 6 ? " red" : "")}>{w}</i>)}
        {cells.map((d, i) => {
          if (!d) return <i key={"e" + i} />
          const hol = !!dayInfo(data, { year: today.year, month: today.month, day: d })?.e.some((e) => e.h)
          const sat = i % 7 === 6
          return <i key={d} className={(d === today.day ? "today " : "") + (hol || sat ? "red" : "")}>{dg(d)}</i>
        })}
      </span>
      <span className="mac-cal-up">
        <span className="mac-cal-uph">Upcoming</span>
        {soon.length === 0 && <span className="mac-cal-none">No holidays ahead in the data.</span>}
        {soon.map((u, i) => (
          <span key={i} className={"mac-cal-ev" + (u.holiday ? " hol" : "")}>
            <i aria-hidden="true" />
            <span><b>{u.titleNp || u.title}</b><small>{dg(u.date.day)} {NP_MONTHS[u.date.month - 1]} · {u.offset === 0 ? "today" : u.offset === 1 ? "tomorrow" : `in ${u.offset} days`}</small></span>
          </span>
        ))}
      </span>
    </button>
  )
}
