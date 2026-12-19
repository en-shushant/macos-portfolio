'use client'

import { useState } from "react"
import { Field, inputCls, Note } from "./toolUi"

// Square feet in one unit
const UNITS: { id: string; label: string; sqft: number; group: string }[] = [
  { id: "ropani", label: "Ropani", sqft: 5476, group: "Hill" },
  { id: "aana", label: "Aana", sqft: 342.25, group: "Hill" },
  { id: "paisa", label: "Paisa", sqft: 85.5625, group: "Hill" },
  { id: "dam", label: "Dam", sqft: 21.390625, group: "Hill" },
  { id: "bigha", label: "Bigha", sqft: 72900, group: "Terai" },
  { id: "kattha", label: "Kattha", sqft: 3645, group: "Terai" },
  { id: "dhur", label: "Dhur", sqft: 182.25, group: "Terai" },
  { id: "sqft", label: "Square feet", sqft: 1, group: "Metric and other" },
  { id: "sqm", label: "Square metres", sqft: 10.7639, group: "Metric and other" },
  { id: "acre", label: "Acre", sqft: 43560, group: "Metric and other" },
]
const fmt = (n: number) => (Number.isFinite(n) ? String(parseFloat(n.toFixed(4))) : "")

export default function LandConverter() {
  const [sqft, setSqft] = useState<number | null>(null)
  const [active, setActive] = useState<{ id: string; raw: string } | null>(null)

  const onEdit = (id: string, raw: string) => {
    setActive({ id, raw })
    const v = Number(raw)
    const u = UNITS.find((x) => x.id === id)!
    setSqft(raw === "" || !Number.isFinite(v) || v < 0 ? null : v * u.sqft)
  }

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Type in any box and all the others update. Everything is converted through square feet.</p>
      {["Hill", "Terai", "Metric and other"].map((g) => (
        <div key={g} className="mb-3">
          <div className="font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1">{g === "Hill" ? "Hill system" : g === "Terai" ? "Terai system" : g}</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {UNITS.filter((u) => u.group === g).map((u) => (
              <Field key={u.id} label={u.label}>
                <input
                  className={inputCls}
                  type="text"
                  inputMode="decimal"
                  value={active?.id === u.id ? active.raw : sqft == null ? "" : fmt(sqft / u.sqft)}
                  onChange={(e) => onEdit(u.id, e.target.value)}
                  onBlur={() => setActive(null)}
                  placeholder="0"
                />
              </Field>
            ))}
          </div>
        </div>
      ))}
      <Note>1 ropani = 16 aana = 64 paisa = 256 dam = 5,476 sq ft. 1 bigha = 20 kattha = 400 dhur = 72,900 sq ft. Local measurement differs slightly between places, so confirm with your land record.</Note>
    </div>
  )
}
