'use client'

import { useState } from "react"
import CopyButton from "./CopyButton"
import { inputCls, labelCls, Note } from "./toolUi"
import { FANCY_COMBINING, FANCY_STYLES, fancy } from "./nepaliText"

export default function FancyText() {
  const [text, setText] = useState("Hello Nepal")
  const rows = [
    ...FANCY_STYLES.map((s) => ({ name: s.name, out: fancy(text, s) })),
    ...FANCY_COMBINING.map((s) => ({ name: s.name, out: s.apply(text) })),
  ]
  return (
    <div className="w-full">
      <label className={labelCls}>Your text</label>
      <input value={text} onChange={(e) => setText(e.target.value)} className={inputCls} placeholder="Type something..." />
      <div className="mt-3 grid gap-1.5 max-h-[420px] overflow-y-auto pr-1">
        {rows.map((r) => (
          <div key={r.name} className="flex items-center gap-2 px-2 py-1.5 border border-dashed border-[var(--blue)] bg-[var(--tint)]">
            <span className="font-elite text-[10px] uppercase tracking-wider text-[var(--blue)] w-24 shrink-0">{r.name}</span>
            <span className="flex-1 text-base text-[var(--ink)] break-all">{r.out || " "}</span>
            <CopyButton text={r.out} />
          </div>
        ))}
      </div>
      <Note>These are special Unicode characters, not fonts, so they paste almost anywhere. Some apps and screen readers may show boxes or read them oddly. Only English letters and digits are changed.</Note>
    </div>
  )
}
