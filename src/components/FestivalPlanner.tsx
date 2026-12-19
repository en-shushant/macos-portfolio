'use client'

import { useEffect, useState } from "react"
import { btnCls, btnOnCls, Field, inputCls, inr, Note } from "./toolUi"

type Festival = "dashain" | "tihar"
type Plan = { budget: string; tasks: { id: number; text: string; done: boolean }[]; expenses: { id: number; label: string; amount: string }[] }

const DEFAULT_TASKS: Record<Festival, string[]> = {
  dashain: ["Clean and decorate the house", "Buy new clothes", "Plan the family gathering and tika visits", "Book bus or flight tickets", "Buy gifts for relatives", "Shop for puja items and jamara supplies", "Stock up on groceries and vegetables", "Keep cash ready for dakshina"],
  tihar: ["Clean the house and doorways", "Buy diyas, candles and lights", "Buy flowers and garlands", "Buy colours for rangoli", "Plan food and sweets (sel roti, fruits)", "Prepare gifts and tika for siblings", "Buy new clothes", "Plan Deusi Bhailo and visits"],
}
const fresh = (f: Festival): Plan => ({ budget: "", tasks: DEFAULT_TASKS[f].map((text, i) => ({ id: i + 1, text, done: false })), expenses: [] })
const key = (f: Festival) => `ngt-festival-plan-v1-${f}`

export default function FestivalPlanner() {
  const [fest, setFest] = useState<Festival>("dashain")
  const [plan, setPlan] = useState<Plan>(fresh("dashain"))
  const [loaded, setLoaded] = useState(false)
  const [task, setTask] = useState("")
  const [label, setLabel] = useState("")
  const [amount, setAmount] = useState("")

  // load this festival's saved plan (stored only in this browser)
  useEffect(() => {
    setLoaded(false)
    try { const s = localStorage.getItem(key(fest)); setPlan(s ? (JSON.parse(s) as Plan) : fresh(fest)) } catch { setPlan(fresh(fest)) }
    setLoaded(true)
  }, [fest])
  useEffect(() => { if (loaded) try { localStorage.setItem(key(fest), JSON.stringify(plan)) } catch { /* private mode */ } }, [plan, loaded, fest])

  const spent = plan.expenses.reduce((a, e) => a + (Number(e.amount) || 0), 0)
  const budget = Number(plan.budget) || 0
  const done = plan.tasks.filter((t) => t.done).length
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0
  const nid = () => Date.now() + Math.floor(Math.random() * 1000)

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">A checklist, budget and expense list. Saved only in this browser, so it stays on this device.</p>
        <div className="flex gap-2">
          <button onClick={() => setFest("dashain")} className={fest === "dashain" ? btnOnCls : btnCls}>Dashain</button>
          <button onClick={() => setFest("tihar")} className={fest === "tihar" ? btnOnCls : btnCls}>Tihar</button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <div className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">Checklist ({done}/{plan.tasks.length})</div>
          <div className="grid gap-1">
            {plan.tasks.map((t) => (
              <label key={t.id} className="flex items-start gap-2 px-2 py-1 border border-[color-mix(in_srgb,var(--blue)_30%,transparent)] bg-[var(--card)] text-sm cursor-pointer">
                <input type="checkbox" checked={t.done} onChange={() => setPlan((p) => ({ ...p, tasks: p.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))} className="mt-1 accent-[var(--blue)]" />
                <span className={"flex-1 " + (t.done ? "line-through text-[var(--text2)]" : "text-[var(--ink)]")}>{t.text}</span>
                <button type="button" onClick={(e) => { e.preventDefault(); setPlan((p) => ({ ...p, tasks: p.tasks.filter((x) => x.id !== t.id) })) }} className="text-[var(--text2)] hover:text-[var(--danger)]" aria-label="Remove task">×</button>
              </label>
            ))}
          </div>
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (task.trim()) { setPlan((p) => ({ ...p, tasks: [...p.tasks, { id: nid(), text: task.trim(), done: false }] })); setTask("") } }}>
            <input className={inputCls} value={task} onChange={(e) => setTask(e.target.value)} placeholder="Add a task..." />
            <button className={btnCls}>add</button>
          </form>
        </div>

        <div>
          <Field label="Budget (Rs)"><input className={inputCls} type="number" inputMode="decimal" value={plan.budget} onChange={(e) => setPlan((p) => ({ ...p, budget: e.target.value }))} placeholder="50000" /></Field>
          <div className="mt-2">
            <div className="h-3 border border-[var(--blue)] bg-[var(--card)]"><div className={"h-full " + (spent > budget && budget > 0 ? "bg-[var(--danger)]" : "bg-[var(--blue)]")} style={{ width: pct + "%" }} /></div>
            <p className="text-xs mt-1 text-[var(--text2)]">Spent <b className="text-[var(--ink)]">{inr(spent)}</b>{budget > 0 && <> of {inr(budget)} · {spent > budget ? <span className="text-[var(--danger)]">over by {inr(spent - budget)}</span> : <>left <b className="text-[var(--ink)]">{inr(budget - spent)}</b></>}</>}</p>
          </div>
          <div className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mt-3 mb-1">Expenses</div>
          <div className="grid gap-1">
            {plan.expenses.length === 0 && <p className="text-xs text-[var(--text2)]">No expenses yet.</p>}
            {plan.expenses.map((e) => (
              <div key={e.id} className="flex items-center gap-2 px-2 py-1 border border-[color-mix(in_srgb,var(--blue)_30%,transparent)] bg-[var(--card)] text-sm">
                <span className="flex-1 text-[var(--ink)]">{e.label}</span><span>{inr(Number(e.amount) || 0)}</span>
                <button type="button" onClick={() => setPlan((p) => ({ ...p, expenses: p.expenses.filter((x) => x.id !== e.id) }))} className="text-[var(--text2)] hover:text-[var(--danger)]" aria-label="Remove expense">×</button>
              </div>
            ))}
          </div>
          <form className="mt-2 grid grid-cols-[1fr_6rem_auto] gap-2" onSubmit={(e) => { e.preventDefault(); if (label.trim() && Number(amount) > 0) { setPlan((p) => ({ ...p, expenses: [...p.expenses, { id: nid(), label: label.trim(), amount }] })); setLabel(""); setAmount("") } }}>
            <input className={inputCls} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="What for?" />
            <input className={inputCls} type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Rs" />
            <button className={btnCls}>add</button>
          </form>
        </div>
      </div>
      <div className="mt-3"><button onClick={() => { if (confirm("Reset this festival's plan to the starting checklist?")) setPlan(fresh(fest)) }} className={btnCls}>reset plan</button></div>
      <Note>Clearing your browser data removes the saved plan.</Note>
    </div>
  )
}
