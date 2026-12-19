'use client'

import { useState } from "react"
import CopyButton from "./CopyButton"
import { btnCls, inputCls, labelCls, Note } from "./toolUi"
import { preetiToUnicode } from "./nepaliText"

export default function PreetiConverter() {
  const [text, setText] = useState("")
  const out = preetiToUnicode(text)
  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">Paste old text typed in the Preeti font and get proper Unicode Nepali.</p>
        <button onClick={() => setText("g]kfn ef/tsf] lj2fno k|wfgdGqL")} className={btnCls}>example</button>
      </div>
      <label className={labelCls}>Preeti text</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="g]kfn" className={inputCls + " resize-y font-mono"} />
      <div className="mt-3 px-3 py-2 border border-dashed border-[var(--blue)] bg-[var(--tint)] min-h-[3.5rem]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)]">Unicode</span>
          <CopyButton text={out} />
        </div>
        <p className="text-xl leading-relaxed text-[var(--ink)] break-words whitespace-pre-wrap">{out || <span className="text-sm text-[var(--text2)]">The converted text appears here.</span>}</p>
      </div>
      <Note>Handles the short-i matra (ि) and the reph (र्) placement, which simple converters get wrong. Rare special keys may still need a manual fix, so proofread important text.</Note>
    </div>
  )
}
