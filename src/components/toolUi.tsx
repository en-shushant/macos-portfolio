// Shared look for the small tools, taken from DateConverter so everything matches.
import type { ReactNode } from "react"

export const inputCls =
  "w-full px-3 py-2 bg-[var(--card)] border-2 border-[var(--ink)] text-[15px] rounded-none focus:outline-none focus:border-[var(--blue)] placeholder:text-[var(--muted2)] text-[var(--ink)]"
export const labelCls = "block font-elite font-bold text-xs text-[var(--ink)] mb-1.5"
export const btnCls =
  "font-elite font-bold text-sm px-4 py-1.5 border-2 border-[var(--ink)] rounded-full bg-[var(--card)] text-[var(--ink)] hover:bg-[var(--yellow)] hover:text-[#14213d] transition-colors"
export const btnOnCls = "font-elite font-bold text-sm px-4 py-1.5 border-2 border-[var(--ink)] rounded-full bg-[var(--ink)] text-[var(--paper)]"

export const inr = (n: number) => "Rs " + Math.round(n).toLocaleString("en-IN")

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  )
}

export function ResultBox({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 px-4 py-3 border-2 border-[var(--ink)] bg-[var(--tint)] shadow-[4px_4px_0_var(--shadow)] flex flex-wrap items-baseline gap-x-4 gap-y-1">
      {children}
    </div>
  )
}

export const Tag = ({ children }: { children: ReactNode }) => (
  <span className="font-elite font-bold text-xs px-2 py-0.5 border-2 border-[var(--ink)] bg-[var(--yellow)] text-[#14213d]">{children}</span>
)

export const Note = ({ children }: { children: ReactNode }) => (
  <p className="text-xs text-[var(--text2)] mt-3">{children}</p>
)

export const Err = ({ children }: { children: ReactNode }) => (
  <p className="text-[var(--danger)] text-xs mt-3" role="alert">{children}</p>
)

export const DISCLAIMER = "Estimate only. Check official sources before relying on it."
