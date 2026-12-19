'use client'

import { useState } from "react"
import { btnCls, inputCls, inr, Note, ResultBox, Tag } from "./toolUi"

type Row = { qty: string; price: string }

export default function WeightedAverage() {
  const [rows, setRows] = useState<Row[]>([{ qty: "100", price: "400" }, { qty: "50", price: "350" }])
  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const valid = rows.filter((r) => Number(r.qty) > 0 && r.price !== "" && Number(r.price) >= 0)
  const units = valid.reduce((a, r) => a + Number(r.qty), 0)
  const cost = valid.reduce((a, r) => a + Number(r.qty) * Number(r.price), 0)
  const avg = units ? cost / units : 0
  const simple = valid.length ? valid.reduce((a, r) => a + Number(r.price), 0) / valid.length : 0

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Your true average cost per share across several purchases (WACC).</p>
      <div className="grid gap-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-end">
            <div>{i === 0 && <label className="block font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">Quantity</label>}<input className={inputCls} type="number" inputMode="numeric" value={r.qty} onChange={(e) => set(i, "qty", e.target.value)} /></div>
            <div>{i === 0 && <label className="block font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">Price per share (Rs)</label>}<input className={inputCls} type="number" inputMode="decimal" value={r.price} onChange={(e) => set(i, "price", e.target.value)} /></div>
            <button onClick={() => setRows((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : x))} className={btnCls + " h-[34px]"} aria-label="Remove row" disabled={rows.length < 2}>×</button>
          </div>
        ))}
      </div>
      <button onClick={() => setRows((x) => [...x, { qty: "", price: "" }])} className={btnCls + " mt-2"}>+ add purchase</button>
      {units > 0 && (
        <ResultBox>
          <Tag>Average cost</Tag>
          <span className="font-elite text-lg text-[var(--ink)]">Rs {avg.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
          <span className="text-xs text-[var(--text2)]">{units.toLocaleString("en-IN")} units · total cost {inr(cost)} · simple average of prices Rs {simple.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</span>
        </ResultBox>
      )}
      <Note>Does not include broker commission or other charges. Use the NEPSE trade cost tool for that.</Note>
    </div>
  )
}
