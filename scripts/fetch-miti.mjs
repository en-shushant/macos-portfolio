// Copies the holiday/tithi data into public/data/miti/ as small files, so the site never depends on the source being up.
// Run:  node scripts/fetch-miti.mjs [year ...]      (defaults to 2083 and 2084; run again each April for the new year)
// Source: https://data.miti.bikram.io  (check its terms before publishing)
import { mkdir, writeFile } from 'node:fs/promises'

const years = process.argv.slice(2).map(Number).filter(Boolean)
if (!years.length) years.push(2083, 2084)

const pad = (n) => String(n).padStart(2, '0')
const adKey = (s) => { const [y, m, d] = s.split('-').map(Number); return `${y}-${pad(m)}-${pad(d)}` }

for (const y of years) {
  await mkdir(`public/data/miti/${y}`, { recursive: true })
  for (let m = 1; m <= 12; m++) {
    const res = await fetch(`https://data.miti.bikram.io/data/${y}/${pad(m)}.json`)
    if (!res.ok) throw new Error(`miti ${y}/${pad(m)}: ${res.status}`)
    const days = await res.json()
    // keep only what the calendar shows: A.D. date, tithi, events (holidays first)
    const compact = days.map((d) => ({
      a: adKey(d.calendarInfo.dates.ad.full.en),
      t: (d.tithiDetails?.title?.np ?? '').trim(),
      te: d.tithiDetails?.display?.np ?? '',
      e: (d.eventDetails ?? [])
        .map((e) => ({ n: e.title?.en || e.title?.np || '', np: e.title?.np || '', h: !!e.isHoliday }))
        .filter((e) => e.n)
        .sort((a, b) => Number(b.h) - Number(a.h)),
    }))
    await writeFile(`public/data/miti/${y}/${pad(m)}.json`, JSON.stringify(compact))
    console.log(`${y}/${pad(m)}: ${compact.length} days`)
    await new Promise((r) => setTimeout(r, 250))
  }
}
