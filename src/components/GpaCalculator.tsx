'use client'

import { useState } from "react"
import Combobox from "./Combobox"
import { btnCls, DISCLAIMER, Field, inputCls, Note, ResultBox, Tag } from "./toolUi"

const GRADES: [string, number][] = [["A+", 4.0], ["A", 3.6], ["B+", 3.2], ["B", 2.8], ["C+", 2.4], ["C", 2.0], ["D", 1.6], ["NG", 0]]
const gp = (g: string) => GRADES.find(([x]) => x === g)?.[1] ?? 0
type Row = { subject: string; credits: string; grade: string }

export default function GpaCalculator() {
  const [rows, setRows] = useState<Row[]>([{ subject: "", credits: "4", grade: "A" }, { subject: "", credits: "3", grade: "B+" }, { subject: "", credits: "3", grade: "A" }])
  const [target, setTarget] = useState("")
  const [doneCredits, setDoneCredits] = useState("")
  const [doneGpa, setDoneGpa] = useState("")
  const [nextCredits, setNextCredits] = useState("")

  const set = (i: number, k: keyof Row, v: string) => setRows((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const valid = rows.filter((r) => Number(r.credits) > 0)
  const credits = valid.reduce((a, r) => a + Number(r.credits), 0)
  const gpa = credits ? valid.reduce((a, r) => a + Number(r.credits) * gp(r.grade), 0) / credits : 0

  const c1 = Number(doneCredits), g1 = Number(doneGpa), c2 = Number(nextCredits), tg = Number(target)
  const plan = c1 > 0 && c2 > 0 && tg > 0 && g1 >= 0 ? (tg * (c1 + c2) - g1 * c1) / c2 : null

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">GPA from your subjects, credits and grades (4.0 scale), plus a planner for the GPA you need next.</p>
      <div className="grid gap-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1.6fr_0.7fr_0.9fr_auto] gap-2 items-end">
            <div>{i === 0 && <label className="block font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">Subject</label>}<input className={inputCls} value={r.subject} onChange={(e) => set(i, "subject", e.target.value)} placeholder={`Subject ${i + 1}`} /></div>
            <div>{i === 0 && <label className="block font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">Credits</label>}<input className={inputCls} type="number" inputMode="decimal" value={r.credits} onChange={(e) => set(i, "credits", e.target.value)} /></div>
            <div>{i === 0 && <label className="block font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">Grade</label>}
              <Combobox options={GRADES.map(([g, p]) => ({ value: g, label: `${g} (${p.toFixed(1)})` }))} value={r.grade} onChange={(v) => set(i, "grade", v)} searchable={false} capitalize={false} className={inputCls} aria-label="Grade" />
            </div>
            <button onClick={() => setRows((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : x))} className={btnCls + " h-[34px]"} aria-label="Remove subject" disabled={rows.length < 2}>×</button>
          </div>
        ))}
      </div>
      <button onClick={() => setRows((x) => [...x, { subject: "", credits: "3", grade: "B" }])} className={btnCls + " mt-2"}>+ add subject</button>
      {credits > 0 && (
        <ResultBox><Tag>GPA</Tag><span className="font-elite text-lg text-[var(--ink)]">{gpa.toFixed(2)}</span><span className="text-xs text-[var(--text2)]">{credits} credits · NG counts as 0</span></ResultBox>
      )}

      <div className="mt-4 border-t border-dashed border-[var(--blue)] pt-3">
        <Tag>Planner: what GPA do I need next?</Tag>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-1">
          <Field label="Credits done"><input className={inputCls} type="number" inputMode="decimal" value={doneCredits} onChange={(e) => setDoneCredits(e.target.value)} /></Field>
          <Field label="GPA so far"><input className={inputCls} type="number" inputMode="decimal" value={doneGpa} onChange={(e) => setDoneGpa(e.target.value)} /></Field>
          <Field label="Credits to come"><input className={inputCls} type="number" inputMode="decimal" value={nextCredits} onChange={(e) => setNextCredits(e.target.value)} /></Field>
          <Field label="Target GPA"><input className={inputCls} type="number" inputMode="decimal" value={target} onChange={(e) => setTarget(e.target.value)} /></Field>
        </div>
        {plan != null && (
          <ResultBox>
            <Tag>Needed</Tag>
            {plan > 4 ? <span className="text-sm text-[var(--danger)]">Not reachable: it needs {plan.toFixed(2)}, above the 4.0 maximum.</span>
              : plan <= 0 ? <span className="text-sm text-[var(--ink)]">Already safe: any grade keeps you at or above the target.</span>
              : <span className="font-elite text-lg text-[var(--ink)]">{plan.toFixed(2)} GPA over the next {c2} credits</span>}
          </ResultBox>
        )}
      </div>
      <Note>Uses the grade points A+ 4.0, A 3.6, B+ 3.2, B 2.8, C+ 2.4, C 2.0, D 1.6. Check your own university&apos;s scale. {DISCLAIMER}</Note>
    </div>
  )
}
