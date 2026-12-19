'use client'

import { useState } from "react"
import { btnCls } from "./toolUi"

export default function CopyButton({ text, label = "copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500) } catch { /* clipboard blocked */ }
      }}
      className={btnCls}
      disabled={!text}
    >
      {done ? "copied" : label}
    </button>
  )
}
