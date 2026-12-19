'use client'

import { useRef, useState } from "react"
import CopyButton from "./CopyButton"
import { btnCls, inputCls } from "./toolUi"

const ROWS: { label: string; keys: string[] }[] = [
  { label: "Vowels", keys: ["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ", "अं", "अः"] },
  { label: "Matras", keys: ["ा", "ि", "ी", "ु", "ू", "ृ", "े", "ै", "ो", "ौ", "ं", "ँ", "ः", "्"] },
  { label: "Consonants", keys: ["क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ", "ट", "ठ", "ड", "ढ", "ण", "त", "थ", "द", "ध", "न", "प", "फ", "ब", "भ", "म", "य", "र", "ल", "व", "श", "ष", "स", "ह", "क्ष", "त्र", "ज्ञ"] },
  { label: "Numbers and marks", keys: ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९", "।", "॥", "ॐ", "रु"] },
]

export default function UnicodeKeyboard() {
  const [text, setText] = useState("")
  const ref = useRef<HTMLTextAreaElement>(null)

  const insert = (s: string) => {
    const el = ref.current
    const a = el?.selectionStart ?? text.length, b = el?.selectionEnd ?? text.length
    const next = text.slice(0, a) + s + text.slice(b)
    setText(next)
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(a + s.length, a + s.length) })
  }
  const back = () => {
    const el = ref.current
    const a = el?.selectionStart ?? text.length, b = el?.selectionEnd ?? text.length
    const start = a === b ? Math.max(0, a - [...text.slice(0, a)].slice(-1)[0]?.length) : a
    setText(text.slice(0, start) + text.slice(b))
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(start, start) })
  }

  return (
    <div className="w-full">
      <textarea ref={ref} value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="Click the keys to type in Nepali..." className={inputCls + " resize-y text-lg"} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button onClick={() => insert(" ")} className={btnCls}>space</button>
        <button onClick={() => insert("\n")} className={btnCls}>new line</button>
        <button onClick={back} className={btnCls}>⌫</button>
        <button onClick={() => setText("")} className={btnCls}>clear</button>
        <CopyButton text={text} />
      </div>
      {ROWS.map((r) => (
        <div key={r.label} className="mt-3">
          <div className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">{r.label}</div>
          <div className="flex flex-wrap gap-1">
            {r.keys.map((k) => (
              <button key={k} type="button" onClick={() => insert(k)} className="min-w-[2.2rem] h-9 px-2 text-lg border border-[var(--blue)] bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--tint2)] active:translate-y-px">
                {k}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
