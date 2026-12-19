'use client'

import { useState } from "react"
import { Field, inputCls, inr, Note, ResultBox, Tag, DISCLAIMER } from "./toolUi"

export default function SipCalculator() {
  const [monthly, setMonthly] = useState("10000")
  const [rate, setRate] = useState("12")
  const [years, setYears] = useState("10")

  const m = Number(monthly), months = Number(years) * 12, i = Number(rate) / 1200
  const ok = m > 0 && months > 0 && i >= 0 && Number.isFinite(m + months + i)
  const g = Math.pow(1 + i, months)
  // annuity-due: each deposit is made at the start of its month
  const fv = !ok ? 0 : i === 0 ? m * months : m * ((g - 1) / i) * (1 + i)
  const invested = m * months

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">What a monthly investment could grow to, assuming a steady yearly return.</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Field label="Per month (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={monthly} onChange={(e) => setMonthly(e.target.value)} /></Field>
        <Field label="Return (% a year)"><input className={inputCls} type="number" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} /></Field>
        <Field label="Years"><input className={inputCls} type="number" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} /></Field>
      </div>
      {ok && (
        <ResultBox>
          <Tag>Future value</Tag>
          <span className="font-elite text-lg text-[var(--ink)]">{inr(fv)}</span>
          <span className="text-xs text-[var(--text2)]">invested {inr(invested)} · gain {inr(fv - invested)} · {(fv / invested).toFixed(2)}x</span>
        </ResultBox>
      )}
      <Note>Returns are not guaranteed. {DISCLAIMER}</Note>
    </div>
  )
}
