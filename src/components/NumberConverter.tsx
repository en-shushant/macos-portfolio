'use client'

import { useState } from "react"
import { btnCls, btnOnCls, inputCls, labelCls, ResultBox, Tag } from "./toolUi"

const NP = "०१२३४५६७८९"

export default function NumberConverter() {
  const [toNepali, setToNepali] = useState(true)
  const [text, setText] = useState("")
  const [copied, setCopied] = useState(false)

  const out = toNepali
    ? text.replace(/[0-9]/g, (d) => NP[Number(d)])
    : text.replace(/[०-९]/g, (d) => String(NP.indexOf(d)))

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(out)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard blocked */ }
  }

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">Swap English digits (0-9) and Nepali digits (०-९). Other text is left alone.</p>
        <div className="flex gap-2">
          <button onClick={() => setToNepali(true)} className={toNepali ? btnOnCls : btnCls}>0-9 → ०-९</button>
          <button onClick={() => setToNepali(false)} className={!toNepali ? btnOnCls : btnCls}>०-९ → 0-9</button>
        </div>
      </div>
      <label className={labelCls}>{toNepali ? "English digits" : "Nepali digits"}</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder={toNepali ? "e.g. 2083 Ashwin 24" : "e.g. २०८३ आश्विन २४"} className={inputCls + " resize-y"} />
      {text && (
        <ResultBox>
          <Tag>{toNepali ? "Nepali" : "English"}</Tag>
          <span className="font-elite text-lg text-[var(--ink)] break-all">{out}</span>
          <button onClick={copy} className={btnCls}>{copied ? "copied" : "copy"}</button>
        </ResultBox>
      )}
    </div>
  )
}
