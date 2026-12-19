'use client'

import { useState } from "react"
import { DISCLAIMER, Field, inputCls, inr, Note, ResultBox, Tag } from "./toolUi"

export default function DividendCalculator() {
  const [shares, setShares] = useState("100")
  const [cash, setCash] = useState("10")
  const [bonus, setBonus] = useState("15")
  const [tax, setTax] = useState("5")
  const [face, setFace] = useState("100")

  const n = Number(shares), c = Number(cash) / 100, b = Number(bonus) / 100, tx = Number(tax) / 100, fv = Number(face)
  const ok = n > 0 && [c, b, tx, fv].every((v) => Number.isFinite(v) && v >= 0)
  const cashGross = n * fv * c
  const bonusShares = Math.floor(n * b)
  const bonusValue = bonusShares * fv
  const taxCash = cashGross * tx, taxBonus = bonusValue * tx
  const netCash = cashGross - taxCash - taxBonus

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Cash and bonus share dividend on the shares you hold. Percentages are of the face value.</p>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        <Field label="Shares held"><input className={inputCls} type="number" inputMode="numeric" value={shares} onChange={(e) => setShares(e.target.value)} /></Field>
        <Field label="Cash dividend (%)"><input className={inputCls} type="number" inputMode="decimal" value={cash} onChange={(e) => setCash(e.target.value)} /></Field>
        <Field label="Bonus shares (%)"><input className={inputCls} type="number" inputMode="decimal" value={bonus} onChange={(e) => setBonus(e.target.value)} /></Field>
        <Field label="Tax (%)"><input className={inputCls} type="number" inputMode="decimal" value={tax} onChange={(e) => setTax(e.target.value)} /></Field>
        <Field label="Face value (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={face} onChange={(e) => setFace(e.target.value)} /></Field>
      </div>
      {ok && (
        <ResultBox>
          <Tag>You receive</Tag>
          <span className="font-elite text-lg text-[var(--ink)]">{inr(netCash)} cash</span>
          <span className="font-elite text-lg text-[var(--ink)]">+ {bonusShares} bonus shares</span>
          <span className="text-xs text-[var(--text2)] basis-full">
            cash dividend {inr(cashGross)} − tax on cash {inr(taxCash)} − tax on bonus {inr(taxBonus)} (bonus worth {inr(bonusValue)} at face value). Total shares after bonus: {n + bonusShares}.
          </span>
        </ResultBox>
      )}
      <Note>Bonus shares are rounded down to whole shares. The default 5% tax on both cash and bonus follows the usual rule for individuals; check the company notice. {DISCLAIMER}</Note>
    </div>
  )
}
