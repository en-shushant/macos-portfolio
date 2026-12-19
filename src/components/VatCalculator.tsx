'use client'

import { useState } from "react"
import type { Rates } from "@/content/rates"
import { btnCls, btnOnCls, DISCLAIMER, Field, inputCls, inr, Note, ResultBox, Tag } from "./toolUi"

export default function VatCalculator({ rates }: { rates?: Rates }) {
  const [add, setAdd] = useState(true)
  const [amount, setAmount] = useState("")
  const [rate, setRate] = useState(String(rates?.vatPercent ?? 13))

  const a = Number(amount), r = Number(rate)
  const ok = amount !== "" && a >= 0 && r >= 0 && Number.isFinite(a + r)
  const base = !ok ? 0 : add ? a : a / (1 + r / 100)
  const vat = !ok ? 0 : add ? a * (r / 100) : a - base
  const total = base + vat

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">Add VAT to a price, or take it out of a price that already includes it.</p>
        <div className="flex gap-2">
          <button onClick={() => setAdd(true)} className={add ? btnOnCls : btnCls}>add VAT</button>
          <button onClick={() => setAdd(false)} className={!add ? btnOnCls : btnCls}>remove VAT</button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label={add ? "Price without VAT (Rs)" : "Price with VAT (Rs)"}><input className={inputCls} type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1000" /></Field>
        <Field label="VAT (%)"><input className={inputCls} type="number" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} /></Field>
      </div>
      {ok && (
        <ResultBox>
          <Tag>Total</Tag>
          <span className="font-elite text-lg text-[var(--ink)]">{inr(total)}</span>
          <span className="text-xs text-[var(--text2)]">price {inr(base)} · VAT {inr(vat)}</span>
        </ResultBox>
      )}
      <Note>{rates?.updated ? `Standard rate last updated ${rates.updated}. ` : ""}{DISCLAIMER}</Note>
    </div>
  )
}
