'use client'

import { useState } from "react"
import { DISCLAIMER, inputCls, inr, labelCls, Note } from "./toolUi"

type Loan = { amount: string; rate: string; years: string; extra: string }

function simulate(l: Loan) {
  const P = Number(l.amount), r = Number(l.rate) / 1200, n = Number(l.years) * 12, extra = Math.max(0, Number(l.extra) || 0)
  if (!(P > 0 && n > 0 && r >= 0) || !Number.isFinite(P + r + n)) return null
  const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  let bal = P, months = 0, interest = 0
  while (bal > 0.005 && months < 1200) {
    const i = bal * r
    const pay = Math.min(emi + extra, bal + i)
    interest += i
    bal = bal + i - pay
    months++
  }
  return { emi, months, interest, total: P + interest }
}

export default function LoanComparison() {
  const [loans, setLoans] = useState<Loan[]>([
    { amount: "2000000", rate: "11", years: "15", extra: "0" },
    { amount: "2000000", rate: "11", years: "15", extra: "5000" },
    { amount: "2000000", rate: "10", years: "20", extra: "0" },
  ])
  const set = (i: number, k: keyof Loan, v: string) => setLoans((x) => x.map((l, j) => (j === i ? { ...l, [k]: v } : l)))
  const res = loans.map(simulate)
  const best = Math.min(...res.map((r) => (r ? r.interest : Infinity)))
  const fields: [keyof Loan, string][] = [["amount", "Loan (Rs)"], ["rate", "Rate (% a year)"], ["years", "Years"], ["extra", "Extra a month (Rs)"]]

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Compare up to three loans side by side, with an optional extra monthly payment.</p>
      <div className="grid gap-3 md:grid-cols-3">
        {loans.map((l, i) => (
          <div key={i} className="border border-[var(--blue)] p-2.5 bg-[var(--card)]">
            <p className="font-elite text-sm text-[var(--blue)] mb-2">Loan {String.fromCharCode(65 + i)}</p>
            {fields.map(([k, label]) => (
              <div key={k} className="mb-1.5">
                <label className={labelCls}>{label}</label>
                <input className={inputCls} type="number" inputMode="decimal" value={l[k]} onChange={(e) => set(i, k, e.target.value)} />
              </div>
            ))}
            {res[i] ? (
              <div className={"mt-2 px-2 py-1.5 border border-dashed text-xs leading-relaxed " + (res[i]!.interest === best ? "border-[var(--blue)] bg-[var(--tint2)]" : "border-[var(--blue)] bg-[var(--tint)]")}>
                <p>EMI <b className="text-[var(--ink)]">{inr(res[i]!.emi)}</b>{Number(l.extra) > 0 ? ` + ${inr(Number(l.extra))}` : ""}</p>
                <p>Paid off in <b className="text-[var(--ink)]">{Math.floor(res[i]!.months / 12)}y {res[i]!.months % 12}m</b></p>
                <p>Interest <b className="text-[var(--ink)]">{inr(res[i]!.interest)}</b></p>
                <p>Total paid <b className="text-[var(--ink)]">{inr(res[i]!.total)}</b></p>
                {res[i]!.interest === best && <p className="font-elite text-[var(--blue)] mt-1">★ lowest interest</p>}
              </div>
            ) : <p className="text-xs text-[var(--text2)] mt-2">Fill in the loan, rate and years.</p>}
          </div>
        ))}
      </div>
      <Note>Assumes a fixed rate and payments at the end of each month. Banks may differ on fees and rate changes. {DISCLAIMER}</Note>
    </div>
  )
}
