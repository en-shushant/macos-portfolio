'use client'

import { useState } from "react"
import CopyButton from "./CopyButton"
import { inputCls, labelCls, Note } from "./toolUi"
import { romanToDevanagari } from "./nepaliText"

export default function NepaliTyping() {
  const [text, setText] = useState("")
  const out = romanToDevanagari(text)
  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Type Nepali words in English letters and get Devanagari. Works offline in your browser.</p>
      <label className={labelCls}>Type here (e.g. namaste)</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="mero naam Shushant ho." className={inputCls + " resize-y"} />
      <div className="mt-3 px-3 py-2 border border-dashed border-[var(--blue)] bg-[var(--tint)] min-h-[3.5rem]">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)]">Nepali</span>
          <CopyButton text={out} />
        </div>
        <p className="text-xl leading-relaxed text-[var(--ink)] break-words whitespace-pre-wrap">{out || <span className="text-sm text-[var(--text2)]">Your Devanagari appears here.</span>}</p>
      </div>
      <Note>
        Keys: a, aa (ा), i, ee (ी), u, oo (ू), e, ai, o, au · kh gh ch chh jh th dh ph bh sh · T Th D Dh N (ट ठ ड ढ ण) · S (ष) · Y (ञ) · ng (ङ) · ksh (क्ष) · gy (ज्ञ) · tr (त्र) · M (ं) · H (ः) · rri (ऋ) · . (।).
        A consonant that is followed by another consonant joins it (kathmandu gives कथ्मन्दु). Type an extra a to keep them apart: kathamandu.
      </Note>
    </div>
  )
}
