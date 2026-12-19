'use client'

// Nepal's new postal code system (Department of Postal Services, UPU format): 1 digit province + 2 digit district + 2 digit local level = 5 digit code,
// plus 2 digits for the ward office = 7 digits. Data is a plain JSON file fetched on first use.
import { useEffect, useMemo, useState } from "react"
import { Loader2 } from "lucide-react"
import { inputCls, labelCls, Tag, Note, Err } from "./toolUi"
import CopyButton from "./CopyButton"

type Row = [code: string, name: string, nameNp: string, kind: string, wards: number, office: string]
type Data = { provinces: Record<string, string>; districts: Record<string, string>; rows: Row[] }

const KIND: Record<string, string> = { metro: "Metropolitan city", submetro: "Sub-metropolitan city", municipality: "Municipality", rural: "Rural municipality", hq: "District headquarters" }
const DATA_VERSION = "20261218"
const SHOW = 40

export default function PostalCodes() {
  const [data, setData] = useState<Data | null>(null)
  const [err, setErr] = useState("")
  const [q, setQ] = useState("")
  const [prov, setProv] = useState("")
  const [dist, setDist] = useState("")
  const [open, setOpen] = useState<string | null>(null)
  const [more, setMore] = useState(SHOW)

  useEffect(() => {
    fetch(`/data/postal/codes.json?v=${DATA_VERSION}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("The postal code list could not be loaded."))))
      .then(setData)
      .catch((e) => setErr(e.message || "Could not load the data."))
  }, [])

  const districts = useMemo(() => {
    if (!data) return []
    return Object.entries(data.districts).filter(([d]) => !prov || d[0] === prov)
  }, [data, prov])

  const results = useMemo(() => {
    if (!data) return []
    const s = q.trim().toLowerCase().replace(/\s+/g, " ")
    const digits = s.replace(/\D/g, "")
    let list = data.rows.filter((r) => (!prov || r[0][0] === prov) && (!dist || r[0].slice(0, 3) === dist))
    if (s) {
      if (/^\d+$/.test(s)) list = list.filter((r) => r[0].startsWith(digits.slice(0, 5)))
      else {
        const words = s.split(" ")
        list = list.filter((r) => {
          const hay = (r[1] + " " + r[2] + " " + data.districts[r[0].slice(0, 3)] + " " + r[5]).toLowerCase()
          return words.every((w) => hay.includes(w))
        })
        // exact name matches first, then names that start with the text
        list.sort((a, b) => Number(b[1].toLowerCase().startsWith(s)) - Number(a[1].toLowerCase().startsWith(s)))
      }
    }
    return list
  }, [data, q, prov, dist])

  const wardHit = useMemo(() => {
    const d = q.replace(/\D/g, "")
    return /^\d{7}$/.test(d) ? { code: d.slice(0, 5), ward: parseInt(d.slice(5), 10) } : null
  }, [q])

  if (err) return <Err>{err}</Err>
  if (!data) return <div className="flex items-center gap-2 text-sm"><Loader2 className="w-4 h-4 animate-spin" aria-hidden /> Loading postal codes…</div>

  const shown = results.slice(0, more)

  return (
    <div className="w-full">
      <label className={labelCls} htmlFor="pc-q">Find a postal code</label>
      <input
        id="pc-q"
        value={q}
        onChange={(e) => { setQ(e.target.value); setMore(SHOW); setOpen(null) }}
        placeholder="Municipality, district, or a code like 30105 or 3010503"
        className={inputCls}
        autoComplete="off"
        inputMode="search"
      />
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelCls} htmlFor="pc-p">Province</label>
          <select id="pc-p" value={prov} onChange={(e) => { setProv(e.target.value); setDist(""); setMore(SHOW) }} className={inputCls}>
            <option value="">All provinces</option>
            {Object.entries(data.provinces).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className={labelCls} htmlFor="pc-d">District</label>
          <select id="pc-d" value={dist} onChange={(e) => { setDist(e.target.value); setMore(SHOW) }} className={inputCls}>
            <option value="">All districts</option>
            {districts.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      <p className="text-xs text-[var(--text2)] mt-3" role="status">
        {results.length} {results.length === 1 ? "local level" : "local levels"}{results.length > shown.length ? `, showing ${shown.length}` : ""}
      </p>

      <ul className="mt-2 space-y-3">
        {shown.map((r) => {
          const [code, name, np, kind, wards, office] = r
          const d = code.slice(0, 3)
          const isOpen = open === code || (wardHit?.code === code && results.length <= 3)
          return (
            <li key={code} className="border-2 border-[var(--ink)] bg-[var(--card)] p-3 shadow-[4px_4px_0_var(--shadow)]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-elite font-bold text-base leading-tight">{name}{np && <span lang="ne" className="deva font-normal text-sm text-[var(--text2)] ml-2">{np}</span>}</p>
                  <p className="text-xs text-[var(--text2)] mt-0.5">{data.districts[d]} · {data.provinces[code[0]]}</p>
                </div>
                <span className="font-cousine font-bold text-xl tracking-wider px-2 py-0.5 border-2 border-[var(--ink)] bg-[var(--yellow)] text-[#14213d]">{code}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <Tag>{KIND[kind] ?? kind}</Tag>
                <span className="text-xs">{wards} wards: {code}01 to {code}{String(wards).padStart(2, "0")}</span>
              </div>
              {office && <p className="text-xs mt-1.5 text-[var(--text2)]">{office}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <CopyButton text={code} label="copy code" />
                <button type="button" onClick={() => setOpen(isOpen ? null : code)} aria-expanded={isOpen} className="text-sm underline">
                  {isOpen ? "hide ward codes" : "ward codes"}
                </button>
              </div>
              {isOpen && (
                <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                  {Array.from({ length: wards }, (_, i) => {
                    const w = String(i + 1).padStart(2, "0")
                    const hit = wardHit?.code === code && wardHit.ward === i + 1
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(code + w).catch(() => {})}
                        title="Copy"
                        className={"text-left px-2 py-1 border-2 border-[var(--ink)] text-xs " + (hit ? "bg-[var(--yellow)] text-[#14213d]" : "bg-[var(--tint)] hover:bg-[var(--yellow)] hover:text-[#14213d]")}
                      >
                        <span className="block text-[10px] text-[var(--text2)]">Ward {i + 1}</span>
                        <span className="font-cousine font-bold">{code}{w}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      {results.length === 0 && <p className="text-sm mt-3">Nothing matches. Try the municipality name, or a shorter part of it.</p>}
      {results.length > shown.length && (
        <button type="button" onClick={() => setMore((m) => m + SHOW)} className="mt-3 text-sm underline">show {Math.min(SHOW, results.length - shown.length)} more</button>
      )}

      <div className="mt-5 border-2 border-dashed border-[var(--blue)] bg-[var(--tint)] p-3 text-sm">
        <p className="font-elite font-bold text-xs uppercase text-[var(--blue)] mb-1">How the code is built</p>
        <p>
          <span className="font-cousine font-bold">3 01 05 03</span> means province <b>3</b> (Bagmati), district <b>01</b> (Dolakha), local level <b>05</b> (Jiri), ward <b>03</b>.
          The first five digits are the local level. Two more digits add the ward office.
        </p>
      </div>
      <Note>Source: Department of Postal Services, Ministry of Communication and Information Technology, UPU postal code list for Nepal&rsquo;s 753 local levels. District headquarters are listed under the district&rsquo;s own post office.</Note>
    </div>
  )
}
