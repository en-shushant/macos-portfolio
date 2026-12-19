import { adToBs, bsToAd, daysInBsMonth, WEEKDAYS } from "./bsCalendar"

export type MitiEvent = { n: string; np: string; h: boolean }        // n = English (or Nepali) title, h = public holiday
export type MitiDay = { a: string; t: string; te: string; e: MitiEvent[] } // a = A.D. date, t = tithi (Nepali), te = tithi end time
export type Bs = { year: number; month: number; day: number }

// Holiday and tithi data is optional. It is only fetched when the files exist at build time
// (NEXT_PUBLIC_HAS_MITI=1, set in .env.production); otherwise the calendar runs on the exact
// month lengths in bsCalendar.ts and shows no holidays.
// Bump when the files in public/data/miti change, so browsers do not keep serving an older copy.
const DATA_VERSION = "20261218"
export const HAS_MITI = process.env.NEXT_PUBLIC_HAS_MITI === "1"

export const adKey = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`

// The dataset ties holidays and tithi to the B.S. day (day N of the month file = B.S. day N); its own A.D. labels
// drift by a day in a few months, so we look days up by B.S. day and only use an entry if its A.D. label is
// within a day of the date our own calendar gives. Anything further off is ignored rather than shown on the wrong day.
const cache = new Map<string, Promise<MitiDay[]>>()
export function loadMonth(year: number, month: number): Promise<MitiDay[]> {
  if (!HAS_MITI) return Promise.resolve([])
  const key = `${year}/${String(month).padStart(2, "0")}`
  if (!cache.has(key)) {
    cache.set(key, fetch(`/data/miti/${key}.json?v=${DATA_VERSION}`).then((r) => (r.ok ? r.json() : [])).catch(() => []))
  }
  return cache.get(key)!
}

export function dayInfo(days: MitiDay[], bs: Bs): MitiDay | undefined {
  const entry = days[bs.day - 1]
  const r = bsToAd(bs.year, bs.month, bs.day)
  if (!entry || !r.ok) return undefined
  const ours = Date.UTC(r.date.year, r.date.month - 1, r.date.day)
  const [y, m, d] = entry.a.split("-").map(Number)
  return Math.abs(Date.UTC(y, m - 1, d) - ours) <= 86400000 ? entry : undefined
}

export const adOfBs = (b: Bs) => {
  const r = bsToAd(b.year, b.month, b.day)
  return r.ok ? r.date : null
}

// Today's BS date, using Nepal time whatever the visitor's timezone
export function todayBs(): Bs | null {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date()).split("-").map(Number)
  const r = adToBs(y, m, d)
  return r.ok ? r.date : null
}

export function todayAd(): { year: number; month: number; day: number } {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date()).split("-").map(Number)
  return { year: y, month: m, day: d }
}

// Blank cells before day 1, and how many days the month has
export function monthGrid(year: number, month: number) {
  const first = bsToAd(year, month, 1)
  return { lead: first.ok ? WEEKDAYS.indexOf(first.weekday) : 0, days: daysInBsMonth(year, month) }
}

export const nextDay = (b: Bs): Bs => {
  let { year, month, day } = b
  if (++day > daysInBsMonth(year, month)) {
    day = 1
    if (++month > 12) { month = 1; year++ }
  }
  return { year, month, day }
}

// Next days that have an event or holiday, looking up to `horizon` days ahead (today included).
export async function upcoming(from: Bs, max = 400, horizon = 240) {
  const out: { date: Bs; offset: number; title: string; titleNp: string; more: number; holiday: boolean }[] = []
  let cur = from
  for (let i = 0; i < horizon && out.length < max; i++) {
    const info = dayInfo(await loadMonth(cur.year, cur.month), cur)
    const ev = (info?.e ?? []).filter((e) => e.n !== "Public Holiday")
    const holiday = !!info?.e.some((e) => e.h)
    if (ev.length || holiday) {
      const first = ev.find((e) => e.h) ?? ev[0]
      out.push({ date: cur, offset: i, title: first?.n ?? "Public holiday", titleNp: first?.np ?? "", more: Math.max(0, ev.length - 1), holiday })
    }
    cur = nextDay(cur)
    if (cur.year > 2099) break
  }
  return out
}
