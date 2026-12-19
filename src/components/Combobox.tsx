'use client'

import { useState, useEffect, useRef } from "react"

export type Opt = string | { value: string; label: string }

interface Props {
  options: Opt[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  // When true, typed text that isn't in the list is accepted as the value
  freeText?: boolean
  // false = tap-to-pick list with no typing (no keyboard pops up on phones)
  searchable?: boolean
  // Show list items with a capital first letter (district names are stored in lowercase)
  capitalize?: boolean
  className?: string
  "aria-label"?: string
}

const norm = (o: Opt) => (typeof o === "string" ? { value: o, label: o } : o)

export default function Combobox({
  options, value, onChange, placeholder, disabled, freeText, searchable = true, capitalize = true, className, ...rest
}: Props) {
  const opts = options.map(norm)
  const labelOf = (v: string) => opts.find((o) => o.value === v)?.label ?? (freeText ? v : "")

  const [query, setQuery] = useState(labelOf(value))
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [typed, setTyped] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Keep the box in sync when the parent changes the value (e.g. district reset) or the options load
  const shownLabel = labelOf(value)
  useEffect(() => {
    if (!typed) setQuery(shownLabel)
  }, [shownLabel, typed])

  // Show everything until the user types, then filter
  const q = query.trim().toLowerCase()
  const filtered = !typed || !q ? opts : opts.filter((o) => o.label.toLowerCase().includes(q))
  const shown = filtered.slice(0, 60)

  const close = () => {
    setOpen(false)
    setTyped(false)
    if (!freeText) setQuery(shownLabel)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) close()
    }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("touchstart", onDown)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("touchstart", onDown)
    }
  })

  // Open with the chosen item highlighted and in view
  useEffect(() => {
    if (open && !typed) setActive(Math.max(0, filtered.findIndex((o) => o.value === value)))
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" })
  }, [active, open])

  const select = (o: { value: string; label: string }) => {
    onChange(o.value)
    setQuery(o.label)
    setTyped(false)
    setOpen(false)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      if (!open) return setOpen(true)
      setActive((a) => Math.min(a + 1, shown.length - 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if ((e.key === "Enter" || (e.key === " " && !searchable)) && open && shown[active]) {
      e.preventDefault()
      select(shown[active])
    } else if ((e.key === "Enter" || e.key === " ") && !open && !searchable) {
      e.preventDefault()
      setOpen(true)
    } else if (e.key === "Escape") {
      close()
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <input
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete={searchable ? "list" : "none"}
        aria-label={rest["aria-label"]}
        readOnly={!searchable}
        inputMode={searchable ? undefined : "none"}
        value={query}
        disabled={disabled}
        placeholder={placeholder}
        onFocus={(e) => { setOpen(true); if (searchable) e.currentTarget.select() }}
        onClick={() => setOpen(true)}
        onChange={(e) => {
          if (!searchable) return
          setQuery(e.target.value)
          setTyped(true)
          setActive(0)
          setOpen(true)
          if (freeText) onChange(e.target.value)
        }}
        onKeyDown={onKeyDown}
        className={(className ?? "") + (searchable ? "" : " cursor-pointer caret-transparent")}
      />
      <span aria-hidden="true" className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[var(--blue)] text-[10px]">▼</span>

      {open && !disabled && (
        <div
          ref={listRef}
          role="listbox"
          className="absolute z-20 left-0 right-0 mt-1 max-h-48 overflow-y-auto bg-[var(--card)] border border-[var(--blue)] shadow-[4px_4px_0_var(--shadow)]"
        >
          {shown.length === 0 && <div className="px-2 py-1.5 text-xs text-[color-mix(in_srgb,var(--blue)_60%,transparent)]">No matches</div>}
          {shown.map((o, i) => (
            <button
              key={o.value + i}
              type="button"
              role="option"
              aria-selected={o.value === value}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(o)}
              onMouseEnter={() => setActive(i)}
              className={
                "w-full text-left px-2 py-1 text-sm " +
                (capitalize ? "capitalize " : "") +
                (i === active ? "bg-[var(--tint2)] text-[var(--blue-link)]" : "text-[var(--ink)]") +
                (o.value === value ? " font-bold" : "")
              }
            >
              {o.label}
            </button>
          ))}
          {filtered.length > shown.length && (
            <div className="px-2 py-1 text-center text-[color-mix(in_srgb,var(--blue)_60%,transparent)] text-xs border-t border-[color-mix(in_srgb,var(--blue)_20%,transparent)]">
              Showing {shown.length} of {filtered.length}, keep typing to narrow
            </div>
          )}
        </div>
      )}
    </div>
  )
}
