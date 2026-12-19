'use client'

import { useEffect, useState } from "react"
import Combobox from "./Combobox"
import { btnCls, DISCLAIMER, Field, inputCls, Note, ResultBox, Tag } from "./toolUi"

type Rate = { code: string; name: string; unit: number; buy: number; sell: number }

export default function CurrencyConverter() {
  const [data, setData] = useState<{ date: string; rates: Rate[] } | null>(null)
  const [error, setError] = useState("")
  const [amount, setAmount] = useState("100")
  const [from, setFrom] = useState("USD")
  const [to, setTo] = useState("NPR")

  useEffect(() => {
    fetch("/api/forex")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError("Today's rates could not be loaded. Try again later, or see the Nepal Rastra Bank rates page."))
  }, [])

  const rates = data?.rates ?? []
  // price of 1 unit of currency in NPR (middle of NRB's buying and selling rate)
  const npr = (c: string) => { if (c === "NPR") return 1; const r = rates.find((x) => x.code === c); return r ? (r.buy + r.sell) / 2 / r.unit : null }
  const a = Number(amount), f = npr(from), t = npr(to)
  const ok = f != null && t != null && amount !== "" && a >= 0 && Number.isFinite(a)
  const result = ok ? (a * f!) / t! : 0
  const opts = [{ value: "NPR", label: "NPR · Nepali Rupee" }, ...rates.map((r) => ({ value: r.code, label: `${r.code} · ${r.name}` }))]
  const swap = () => { setFrom(to); setTo(from) }
  const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: n < 1 ? 6 : 2 })

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Convert using the Nepal Rastra Bank reference rates{data ? ` for ${data.date}` : ""}.</p>
      {error && <p className="text-[var(--danger)] text-xs mb-2" role="alert">{error}</p>}
      <div className="grid grid-cols-2 md:grid-cols-[1fr_1.4fr_auto_1.4fr] gap-2 items-end">
        <Field label="Amount"><input type="number" inputMode="decimal" className={inputCls} value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
        <Field label="From"><Combobox options={opts} value={from} onChange={setFrom} searchable capitalize={false} className={inputCls} aria-label="From currency" /></Field>
        <button onClick={swap} className={btnCls + " h-[34px]"} aria-label="Swap currencies">⇄</button>
        <Field label="To"><Combobox options={opts} value={to} onChange={setTo} searchable capitalize={false} className={inputCls} aria-label="To currency" /></Field>
      </div>
      {ok && (
        <ResultBox>
          <Tag>Result</Tag>
          <span className="font-elite text-lg text-[var(--ink)]">{fmt(a)} {from} = {fmt(result)} {to}</span>
          <span className="text-xs text-[var(--text2)]">1 {from} = {fmt(f! / t!)} {to}</span>
        </ResultBox>
      )}
      <Note>These are official reference rates (the middle of NRB&apos;s buying and selling rate). Banks and money transfer companies charge their own rates and fees. {DISCLAIMER}</Note>
    </div>
  )
}
