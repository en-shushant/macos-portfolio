'use client'

import { useState } from "react"
import type { Rates, Slab } from "@/content/rates"
import { btnCls, btnOnCls, DISCLAIMER, Field, inputCls, inr, Note, ResultBox, Tag } from "./toolUi"

export function computeTax(income: number, slabs: Slab[], ssf: boolean) {
  let prev = 0, tax = 0
  const rows: { from: number; to: number | null; rate: number; taxable: number; tax: number }[] = []
  slabs.forEach((s, i) => {
    const rate = ssf && i === 0 ? 0 : s.rate           // SSF members: the first band is 0%
    const top = s.upTo ?? Infinity
    const taxable = Math.max(0, Math.min(income, top) - prev)
    if (taxable > 0) { rows.push({ from: prev, to: s.upTo, rate, taxable, tax: (taxable * rate) / 100 }); tax += (taxable * rate) / 100 }
    prev = top
  })
  return { tax, rows }
}

export default function IncomeTaxCalculator({ rates }: { rates?: Rates }) {
  const [couple, setCouple] = useState(false)
  const [ssf, setSsf] = useState(false)
  const [income, setIncome] = useState("")

  // Since FY 2083/84 individuals and couples share one schedule. The single/couple switch only appears if the two differ.
  const sameSchedule = JSON.stringify(rates?.taxSingle) === JSON.stringify(rates?.taxCouple)
  const slabs = ((couple && !sameSchedule) ? rates?.taxCouple : rates?.taxSingle) ?? []
  const n = Number(income)
  const ok = income !== "" && n >= 0 && Number.isFinite(n) && slabs.length > 0
  const { tax, rows } = ok ? computeTax(n, slabs, ssf) : { tax: 0, rows: [] }

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">Yearly income tax on taxable income, using progressive slabs. {sameSchedule ? "Singles and couples use the same slabs." : ""}</p>
        <div className="flex gap-2">
          {!sameSchedule && (
            <>
              <button onClick={() => setCouple(false)} className={!couple ? btnOnCls : btnCls}>single</button>
              <button onClick={() => setCouple(true)} className={couple ? btnOnCls : btnCls}>couple</button>
            </>
          )}
          <button onClick={() => setSsf(!ssf)} className={ssf ? btnOnCls : btnCls} aria-pressed={ssf}>SSF / pension fund</button>
        </div>
      </div>
      <Field label="Yearly taxable income (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={income} onChange={(e) => setIncome(e.target.value)} placeholder="1200000" /></Field>
      {ok && (
        <>
          <ResultBox>
            <Tag>Tax</Tag>
            <span className="font-elite text-lg text-[var(--ink)]">{inr(tax)}</span>
            <span className="text-xs text-[var(--text2)]">{n > 0 ? ((tax / n) * 100).toFixed(1) : "0.0"}% of income · after tax {inr(n - tax)} · {inr((n - tax) / 12)} a month</span>
          </ResultBox>
          <div className="mt-2 text-xs">
            {rows.map((r) => (
              <div key={r.from} className="grid grid-cols-[1fr_auto_auto] gap-x-4 py-0.5 border-b border-dashed border-[color-mix(in_srgb,var(--blue)_30%,transparent)]">
                <span>{inr(r.from)} to {r.to === null ? "above" : inr(r.to)}</span>
                <span className="text-[var(--blue)]">{r.rate}%</span>
                <span className="text-right">{inr(r.tax)}</span>
              </div>
            ))}
          </div>
        </>
      )}
      {ssf && <Note>The first 1% band (social security tax) is not charged to people contributing to the Social Security Fund or a pension fund, or on pension income. The same goes for sole proprietorship income.</Note>}
      <Note>{rates?.updated ? `Slabs last updated ${rates.updated}. ` : ""}Top band is 27% plus a 2% surcharge. {DISCLAIMER}</Note>
    </div>
  )
}
