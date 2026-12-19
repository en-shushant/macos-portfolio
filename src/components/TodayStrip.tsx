'use client'

import { useEffect, useState } from "react"
import { adToBs, ENGLISH_MONTHS, NEPALI_MONTHS } from "./bsCalendar"
import { dayInfo, loadMonth, todayAd, todayBs } from "./miti"

// One-line "today in Nepal" strip. Reserves its height so nothing jumps when it fills in.
export default function TodayStrip() {
  const [line, setLine] = useState<{ bs: string; ad: string; tithi: string } | null>(null)

  useEffect(() => {
    const b = todayBs()
    const a = todayAd()
    if (!b) return
    const w = adToBs(a.year, a.month, a.day)
    const weekday = w.ok ? w.weekday : ""
    setLine({
      bs: `${b.day} ${NEPALI_MONTHS[b.month - 1]} ${b.year} B.S.${weekday ? " · " + weekday : ""}`,
      ad: `${a.day} ${ENGLISH_MONTHS[a.month - 1]} ${a.year}`,
      tithi: "",
    })
    loadMonth(b.year, b.month).then((m) => {
      const info = dayInfo(m, b)
      if (info?.t) setLine((l) => (l ? { ...l, tithi: info.t } : l))
    })
  }, [])

  return (
    <div className="min-h-[2.25rem] border-y border-dashed border-[var(--blue)] py-2 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1 font-elite text-sm text-[var(--blue)]">
      {line && (
        <>
          <span>today</span>
          <span className="text-[var(--ink)]">{line.bs}</span>
          <span className="text-[var(--text2)]">{line.ad} A.D.</span>
          {line.tithi && <span className="text-[var(--text2)]">{line.tithi}</span>}
        </>
      )}
    </div>
  )
}
