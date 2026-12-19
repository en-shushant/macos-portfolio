'use client'

import { useState } from "react"
import { DISCLAIMER, Field, inputCls, inr, Note, ResultBox, Tag, btnCls, btnOnCls } from "./toolUi"

// Typical broker commission slabs on the transaction amount (editable below). Verify with your broker.
const slabPct = (amt: number) => (amt <= 50_000 ? 0.4 : amt <= 500_000 ? 0.37 : amt <= 2_000_000 ? 0.34 : amt <= 10_000_000 ? 0.3 : 0.27)

export default function NepseTradeCost() {
  const [qty, setQty] = useState("100")
  const [buy, setBuy] = useState("400")
  const [sell, setSell] = useState("460")
  const [longTerm, setLongTerm] = useState(false)
  const [brokerOverride, setBrokerOverride] = useState("")
  const [sebon, setSebon] = useState("0.015")
  const [dp, setDp] = useState("25")
  const [cgtShort, setCgtShort] = useState("7.5")
  const [cgtLong, setCgtLong] = useState("5")

  const q = Number(qty), b = Number(buy), s = Number(sell)
  const ok = q > 0 && b > 0 && s > 0 && [sebon, dp, cgtShort, cgtLong].every((v) => Number.isFinite(Number(v)))
  const brokerPct = (amt: number) => (brokerOverride !== "" ? Number(brokerOverride) : slabPct(amt))
  const fees = (amt: number) => Math.max(10, (amt * brokerPct(amt)) / 100) + (amt * Number(sebon)) / 100 + Number(dp)

  const buyAmt = q * b, sellAmt = q * s
  const buyFees = ok ? fees(buyAmt) : 0, sellFees = ok ? fees(sellAmt) : 0
  const buyTotal = buyAmt + buyFees
  const gain = sellAmt - sellFees - buyTotal
  const cgt = gain > 0 ? (gain * Number(longTerm ? cgtLong : cgtShort)) / 100 : 0
  const net = sellAmt - sellFees - cgt
  const profit = net - buyTotal

  // price at which selling returns exactly what buying cost (no gain, no tax)
  let lo = b, hi = b * 2
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (q * mid - fees(q * mid) >= buyTotal) hi = mid; else lo = mid }
  const breakEven = hi

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">What a share trade really costs: commission, SEBON fee, DP charge and capital gains tax.</p>
        <div className="flex gap-2">
          <button onClick={() => setLongTerm(false)} className={!longTerm ? btnOnCls : btnCls}>under 1 year</button>
          <button onClick={() => setLongTerm(true)} className={longTerm ? btnOnCls : btnCls}>over 1 year</button>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Quantity"><input className={inputCls} type="number" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
        <Field label="Buy price (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={buy} onChange={(e) => setBuy(e.target.value)} /></Field>
        <Field label="Sell price (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={sell} onChange={(e) => setSell(e.target.value)} /></Field>
      </div>
      <details className="mt-2">
        <summary className="font-elite text-xs text-[var(--blue)] cursor-pointer">change the rates</summary>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2">
          <Field label="Broker % (blank = auto)"><input className={inputCls} type="number" inputMode="decimal" value={brokerOverride} onChange={(e) => setBrokerOverride(e.target.value)} placeholder="auto" /></Field>
          <Field label="SEBON fee %"><input className={inputCls} type="number" inputMode="decimal" value={sebon} onChange={(e) => setSebon(e.target.value)} /></Field>
          <Field label="DP charge (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={dp} onChange={(e) => setDp(e.target.value)} /></Field>
          <Field label="CGT under 1y %"><input className={inputCls} type="number" inputMode="decimal" value={cgtShort} onChange={(e) => setCgtShort(e.target.value)} /></Field>
          <Field label="CGT over 1y %"><input className={inputCls} type="number" inputMode="decimal" value={cgtLong} onChange={(e) => setCgtLong(e.target.value)} /></Field>
        </div>
      </details>
      {ok && (
        <>
          <ResultBox>
            <Tag>{profit >= 0 ? "Profit" : "Loss"}</Tag>
            <span className={"font-elite text-lg " + (profit >= 0 ? "text-[var(--ink)]" : "text-[var(--danger)]")}>{inr(Math.abs(profit))}</span>
            <span className="text-xs text-[var(--text2)]">{((profit / buyTotal) * 100).toFixed(2)}% on what you paid · break-even sell price Rs {breakEven.toFixed(2)}</span>
          </ResultBox>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="border border-dashed border-[var(--blue)] bg-[var(--tint)] px-3 py-2">
              <p className="font-elite text-[var(--blue)] mb-1">Buying</p>
              <p>Shares {inr(buyAmt)} + charges {inr(buyFees)}</p><p>Total paid <b className="text-[var(--ink)]">{inr(buyTotal)}</b></p>
            </div>
            <div className="border border-dashed border-[var(--blue)] bg-[var(--tint)] px-3 py-2">
              <p className="font-elite text-[var(--blue)] mb-1">Selling</p>
              <p>Shares {inr(sellAmt)} − charges {inr(sellFees)} − capital gains tax {inr(cgt)}</p><p>You receive <b className="text-[var(--ink)]">{inr(net)}</b></p>
            </div>
          </div>
        </>
      )}
      <Note>Defaults are typical values (broker commission 0.40% to 0.27% by size, SEBON 0.015%, DP Rs 25, capital gains tax 7.5% or 5%), not verified for the current year. Check your broker and the latest rules, and edit the rates above. {DISCLAIMER}</Note>
    </div>
  )
}
