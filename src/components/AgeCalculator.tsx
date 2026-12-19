'use client'

import { useState } from "react"
import { adToBs, bsToAd, ENGLISH_MONTHS, NEPALI_MONTHS } from "./bsCalendar"
import { btnCls, btnOnCls, Err, Field, inputCls, ResultBox, Tag } from "./toolUi"
import Combobox from "./Combobox"
import { todayAd } from "./miti"

type Ymd = { year: number; month: number; day: number }
const dim = (y: number, m: number) => new Date(Date.UTC(y, m, 0)).getUTCDate() // days in AD month m (1-12)

function age(b: Ymd, t: Ymd) {
  let years = t.year - b.year, months = t.month - b.month, days = t.day - b.day
  if (days < 0) { months--; days += dim(t.month === 1 ? t.year - 1 : t.year, t.month === 1 ? 12 : t.month - 1) }
  if (months < 0) { years--; months += 12 }
  return { years, months, days }
}
const utc = (d: Ymd) => Date.UTC(d.year, d.month - 1, d.day)

export default function AgeCalculator() {
  const [bs, setBs] = useState(true)
  const [year, setYear] = useState("")
  const [month, setMonth] = useState("")
  const [day, setDay] = useState("")
  const [out, setOut] = useState<null | { a: ReturnType<typeof age>; days: number; next: number; birthOther: string; weekday: string }>(null)
  const [error, setError] = useState("")

  const calc = () => {
    setOut(null)
    if (!year || !month || !day) return setError("Please fill in the year, month and day.")
    const y = Number(year), m = Number(month), d = Number(day)
    const r = bs ? bsToAd(y, m, d) : adToBs(y, m, d)   // r is the *other* calendar
    if (!r.ok) return setError(r.error)
    const birth: Ymd = bs ? r.date : { year: y, month: m, day: d }
    const t = todayAd()
    if (utc(birth) > utc(t)) return setError("That date is in the future.")
    setError("")
    // next birthday (AD): same month/day, this year or next; 29 Feb falls back to 28 Feb
    const mk = (yr: number): Ymd => ({ year: yr, month: birth.month, day: Math.min(birth.day, dim(yr, birth.month)) })
    let nb = mk(t.year); if (utc(nb) < utc(t)) nb = mk(t.year + 1)
    const other = r.date
    const otherName = bs ? `${other.day} ${ENGLISH_MONTHS[other.month - 1]} ${other.year} A.D.` : `${other.day} ${NEPALI_MONTHS[other.month - 1]} ${other.year} B.S.`
    setOut({ a: age(birth, t), days: Math.round((utc(t) - utc(birth)) / 86400000), next: Math.round((utc(nb) - utc(t)) / 86400000), birthOther: otherName, weekday: r.weekday })
  }

  const months = bs ? NEPALI_MONTHS : ENGLISH_MONTHS
  const reset = (v: boolean) => { setBs(v); setYear(""); setMonth(""); setDay(""); setOut(null); setError("") }

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">Enter a birth date in B.S. or A.D. Age is counted to today in Nepal time.</p>
        <div className="flex gap-2">
          <button onClick={() => reset(true)} className={bs ? btnOnCls : btnCls}>B.S.</button>
          <button onClick={() => reset(false)} className={!bs ? btnOnCls : btnCls}>A.D.</button>
        </div>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); calc() }} className="grid grid-cols-[1fr_1.4fr] md:grid-cols-[1fr_1.5fr_0.7fr_auto] gap-2 items-end">
        <Field label={bs ? "Birth year (B.S.)" : "Birth year (A.D.)"}><input type="number" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} placeholder={bs ? "2055" : "1998"} className={inputCls} /></Field>
        <Field label="Month">
          <Combobox
            options={months.map((m, i) => ({ value: String(i + 1), label: `${i + 1} · ${m}` }))}
            value={month}
            onChange={setMonth}
            placeholder="Select"
            searchable={false}
            capitalize={false}
            className={inputCls}
            aria-label="Month"
          />
        </Field>
        <Field label="Day"><input type="number" inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value)} placeholder="1-32" min="1" max="32" className={inputCls} /></Field>
        <button type="submit" className="col-span-2 md:col-span-1 font-elite text-sm px-4 py-1.5 bg-[var(--blue)] text-[var(--paper)] border border-[var(--blue)] hover:opacity-90 transition-opacity">Calculate</button>
      </form>
      {error && <Err>{error}</Err>}
      {out && (
        <ResultBox>
          <Tag>Age</Tag>
          <span className="font-elite text-lg text-[var(--ink)]">{out.a.years} years, {out.a.months} months, {out.a.days} days</span>
          <span className="text-xs text-[var(--text2)] basis-full">
            {out.days.toLocaleString("en-IN")} days lived · born {out.weekday}, {out.birthOther} · next birthday {out.next === 0 ? "is today" : `in ${out.next} days`}
          </span>
        </ResultBox>
      )}
    </div>
  )
}
