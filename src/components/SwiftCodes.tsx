'use client'

import { useState } from "react"
import CopyButton from "./CopyButton"
import { inputCls, Note, DISCLAIMER } from "./toolUi"
import { SWIFT_BANKS } from "./swiftData"

export default function SwiftCodes() {
  const [q, setQ] = useState("")
  const s = q.trim().toLowerCase()
  const rows = SWIFT_BANKS.filter((b) => !s || b.name.toLowerCase().includes(s) || b.swift.toLowerCase().includes(s))
  return (
    <div className="w-full">
      <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a bank or a code..." aria-label="Search banks" />
      <div className="mt-3 border border-[var(--blue)] bg-[var(--card)] divide-y divide-[color-mix(in_srgb,var(--blue)_25%,transparent)] max-h-[360px] overflow-y-auto">
        {rows.length === 0 && <p className="px-3 py-2 text-sm text-[var(--text2)]">No bank matches that.</p>}
        {rows.map((b) => (
          <div key={b.swift} className="flex items-center gap-3 px-3 py-2">
            <span className="flex-1 text-sm text-[var(--ink)]">{b.name}</span>
            <span className="font-elite text-base text-[var(--blue)] tracking-wider">{b.swift}</span>
            <CopyButton text={b.swift} />
          </div>
        ))}
      </div>
      <Note>Head-office codes (8 characters). Some banks ask you to add XXX for the 11-character form. A wrong code can send money to the wrong place, so confirm with the receiving bank. {DISCLAIMER}</Note>
    </div>
  )
}
