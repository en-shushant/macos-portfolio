'use client'

import { useEffect, useState } from "react"
import { todayBs } from "./miti"

const MONTHS = ["बैशाख", "जेठ", "असार", "श्रावण", "भदौ", "आश्विन", "कार्तिक", "मंसिर", "पौष", "माघ", "फाल्गुन", "चैत्र"]
const DAYS = ["आइतबार", "सोमबार", "मङ्गलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"]
const np = (n: number) => String(n).replace(/\d/g, (c) => "०१२३४५६७८९"[+c])

// Lock-screen style clock: big glass numerals under the menu bar, date line above.
export default function ClockWidget() {
  const [now, setNow] = useState<Date | null>(null)
  const [bs, setBs] = useState("")
  useEffect(() => {
    const tick = () => { const d = new Date(); setNow(d); const b = todayBs(); if (b) setBs(`${DAYS[d.getDay()]}, ${np(b.day)} ${MONTHS[b.month - 1]} ${np(b.year)}`) }
    tick()
    // align to the minute so the face never lags
    let t: ReturnType<typeof setTimeout>
    const loop = () => { tick(); t = setTimeout(loop, 60000 - (Date.now() % 60000) + 50) }
    t = setTimeout(loop, 60000 - (Date.now() % 60000) + 50)
    return () => clearTimeout(t)
  }, [])
  const h = now ? now.getHours() % 12 || 12 : 12
  const m = now ? String(now.getMinutes()).padStart(2, "0") : "00"
  const date = now ? now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : ""
  return (
    <div className="mac-clock-w" role="timer" aria-label={now ? `${h}:${m}` : "Clock"} style={{ visibility: now ? "visible" : "hidden" }}>
      <div className="mac-clock-date">{bs ? <><span lang="ne" className="np">{bs}</span><span> · {date}</span></> : date}</div>
      <div className="mac-clock-time" aria-hidden="true"><span>{h}</span><i>:</i><span>{m}</span></div>
    </div>
  )
}
