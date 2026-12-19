'use client'

import { useState } from "react"
import { inputCls, labelCls } from "./toolUi"

export default function WordCounter() {
  const [text, setText] = useState("")
  const t = text.trim()
  const words = t ? t.split(/\s+/).length : 0
  const stats: [string, string | number][] = [
    ["Words", words],
    ["Characters", text.length],
    ["No spaces", text.replace(/\s/g, "").length],
    ["Sentences", t ? (t.match(/[^.!?।]+[.!?।]+|[^.!?।]+$/g) ?? []).filter((s) => s.trim()).length : 0],
    ["Paragraphs", t ? t.split(/\n\s*\n/).filter((p) => p.trim()).length : 0],
    ["Reading time", words ? Math.max(1, Math.round(words / 200)) + " min" : "0 min"],
  ]
  return (
    <div className="w-full">
      <label className={labelCls}>Your text</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} placeholder="Type or paste English or Nepali text..." className={inputCls + " resize-y"} />
      <div className="mt-3 grid grid-cols-3 sm:grid-cols-6 gap-2">
        {stats.map(([k, v]) => (
          <div key={k} className="px-2 py-2 border border-dashed border-[var(--blue)] bg-[var(--tint)] text-center">
            <div className="font-elite text-lg text-[var(--ink)]">{v}</div>
            <div className="font-elite text-[10px] uppercase tracking-wider text-[var(--blue)]">{k}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
