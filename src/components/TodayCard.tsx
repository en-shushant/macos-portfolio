'use client'

import { useEffect, useState } from "react"
import { adToBs, ENGLISH_MONTHS, NEPALI_MONTHS } from "./bsCalendar"
import { dayInfo, loadMonth, todayAd, todayBs } from "./miti"

// "Today in Nepal" sticker: B.S. date large, A.D. date and tithi underneath. Reserves its size so nothing jumps.
export default function TodayCard({ onOpen }: { onOpen?: (el: HTMLElement) => void }) {
  const [line, setLine] = useState<{ bs: string; weekday: string; ad: string; tithi: string } | null>(null)

  useEffect(() => {
    const b = todayBs()
    const a = todayAd()
    if (!b) return
    const w = adToBs(a.year, a.month, a.day)
    setLine({
      bs: `${b.day} ${NEPALI_MONTHS[b.month - 1]} ${b.year}`,
      weekday: w.ok ? w.weekday : "",
      ad: `${a.day} ${ENGLISH_MONTHS[a.month - 1]} ${a.year}`,
      tithi: "",
    })
    loadMonth(b.year, b.month).then((m) => {
      const info = dayInfo(m, b)
      if (info?.t) setLine((l) => (l ? { ...l, tithi: info.t } : l))
    })
  }, [])

  return (
    <button
      type="button"
      onClick={(e) => onOpen?.(e.currentTarget)}
      aria-label="Open the Nepali calendar"
      className="pop bg-[#2a5cff] text-white text-left px-5 py-3 rotate-[1.5deg] min-w-[15rem] min-h-[5.5rem] cursor-pointer transition-transform hover:rotate-0 hover:-translate-y-0.5"
    >
      <span className="flex items-baseline justify-between gap-4 text-xs">
        <span>Today{line?.weekday ? " · " + line.weekday : ""}</span>
        <span className="underline underline-offset-2">calendar →</span>
      </span>
      {line && (
        <>
          <span className="block font-elite font-extrabold text-2xl md:text-3xl leading-tight">{line.bs} B.S.</span>
          <span className="block text-xs">{line.ad} A.D.{line.tithi ? " · " + line.tithi : ""}</span>
        </>
      )}
    </button>
  )
}
