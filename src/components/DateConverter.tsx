'use client'

import { useState } from "react"
import { adToBs, bsToAd, ENGLISH_MONTHS, NEPALI_MONTHS, BS_MIN_YEAR, BS_MAX_YEAR, type Result } from "./bsCalendar"
import Combobox from "./Combobox"

type Mode = "bs-to-ad" | "ad-to-bs"

export default function DateConverter() {
  const [mode, setMode] = useState<Mode>("bs-to-ad")
  const [year, setYear] = useState("")
  const [month, setMonth] = useState("")
  const [day, setDay] = useState("")
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState("")

  const isBs = mode === "bs-to-ad"
  const months = isBs ? NEPALI_MONTHS : ENGLISH_MONTHS

  const convert = () => {
    setResult(null)
    if (!year || !month || !day) return setError("Please fill in the year, month and day.")
    setError("")
    const r = isBs ? bsToAd(Number(year), Number(month), Number(day)) : adToBs(Number(year), Number(month), Number(day))
    if (!r.ok) return setError(r.error)
    setResult(r)
  }

  const toggleMode = () => {
    setMode(isBs ? "ad-to-bs" : "bs-to-ad")
    setYear("")
    setMonth("")
    setDay("")
    setResult(null)
    setError("")
  }

  const today = () => {
    const t = new Date()
    setMode("ad-to-bs")
    setYear(String(t.getFullYear()))
    setMonth(String(t.getMonth() + 1))
    setDay(String(t.getDate()))
    const r = adToBs(t.getFullYear(), t.getMonth() + 1, t.getDate())
    setError(r.ok ? "" : r.error)
    setResult(r.ok ? r : null)
  }

  const input =
    "w-full px-2 py-1.5 bg-[var(--paper)] border border-[var(--blue)] text-sm focus:outline-none focus:bg-[var(--card)] placeholder:text-[color-mix(in_srgb,var(--blue)_40%,transparent)] text-[var(--ink)]"
  const label = "block font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1"
  const btn =
    "font-elite text-xs px-3 py-1 border border-[var(--blue)] text-[var(--blue)] hover:bg-[var(--blue)] hover:text-[var(--paper)] transition-colors"

  const out = result && result.ok ? result : null
  const outMonths = isBs ? ENGLISH_MONTHS : NEPALI_MONTHS

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">
          Bikram Sambat (B.S.) &harr; Gregorian (A.D.). Exact, from the official calendar ({BS_MIN_YEAR}&ndash;{BS_MAX_YEAR} B.S.).
        </p>
        <div className="flex gap-2">
          <button onClick={today} className={btn}>today</button>
          <button onClick={toggleMode} className={btn}>{isBs ? "B.S. → A.D." : "A.D. → B.S."}</button>
        </div>
      </div>

      <form
        onSubmit={(e) => { e.preventDefault(); convert() }}
        className="grid grid-cols-[1fr_1.4fr] md:grid-cols-[1fr_1.5fr_0.7fr_auto] gap-2 items-end"
      >
        <div>
          <label className={label}>{isBs ? "Year (B.S.)" : "Year (A.D.)"}</label>
          <input type="number" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} placeholder={isBs ? "2081" : "2024"} className={input} />
        </div>
        <div>
          <label className={label}>Month</label>
          <Combobox
            options={months.map((m, i) => ({ value: String(i + 1), label: `${i + 1} · ${m}` }))}
            value={month}
            onChange={setMonth}
            placeholder="Select"
            searchable={false}
            capitalize={false}
            className={input}
            aria-label="Month"
          />
        </div>
        <div>
          <label className={label}>Day</label>
          <input type="number" inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value)} placeholder="1-32" min="1" max="32" className={input} />
        </div>
        <button
          type="submit"
          className="col-span-2 md:col-span-1 font-elite text-sm px-4 py-1.5 bg-[var(--blue)] text-[var(--paper)] border border-[var(--blue)] hover:opacity-90 transition-opacity"
        >
          Convert
        </button>
      </form>

      {error && <p className="text-[var(--danger)] text-xs mt-3" role="alert">{error}</p>}

      {out && (
        <div className="mt-3 px-3 py-2 border border-dashed border-[var(--blue)] bg-[var(--tint)] flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)]">{isBs ? "A.D." : "B.S."}</span>
          <span className="font-elite text-lg text-[var(--ink)]">
            {out.date.day} {outMonths[out.date.month - 1]} {out.date.year}
          </span>
          <span className="text-xs text-[var(--text2)]">{out.weekday}</span>
        </div>
      )}
    </div>
  )
}
