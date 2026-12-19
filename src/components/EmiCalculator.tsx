'use client'

import { useState } from "react"
import { Field, inputCls, inr, Note, ResultBox, Tag, DISCLAIMER } from "./toolUi"

export default function EmiCalculator() {
  const [amount, setAmount] = useState("1000000")
  const [rate, setRate] = useState("12")
  const [years, setYears] = useState("10")

  const P = Number(amount), r = Number(rate) / 1200, n = Number(years) * 12
  const ok = P > 0 && n > 0 && r >= 0 && Number.isFinite(P + r + n)
  const emi = !ok ? 0 : r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Monthly payment (EMI) on a reducing-balance loan.</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <Field label="Loan (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
        <Field label="Rate (% a year)"><input className={inputCls} type="number" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} /></Field>
        <Field label="Years"><input className={inputCls} type="number" inputMode="decimal" value={years} onChange={(e) => setYears(e.target.value)} /></Field>
      </div>
      {ok && (
        <ResultBox>
          <Tag>Monthly</Tag>
          <span className="font-elite text-lg text-[var(--ink)]">{inr(emi)}</span>
          <span className="text-xs text-[var(--text2)]">interest {inr(emi * n - P)} · total {inr(emi * n)} · {Math.round(n)} months</span>
        </ResultBox>
      )}
      <Note>{DISCLAIMER}</Note>
    </div>
  )
}
