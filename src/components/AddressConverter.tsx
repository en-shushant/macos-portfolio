'use client'

import { useState, useEffect, useCallback } from "react"
import { Loader2 } from "lucide-react"
import Combobox from "./Combobox"

interface District {
  name: string
  name_np?: string
}

interface VDC {
  name: string
  norm_key: string
  fuzzy_key: string
}

interface ConversionResult {
  old_district: string
  old_vdc: string
  old_vdc_np?: string
  old_ward: number
  province: string
  new_district: string
  new_district_np?: string
  new_palika: string
  new_palika_np?: string
  palika_type?: string
  new_ward: number
  new_ward_np?: string
}

// Map the API's palika_type to the Nepali and English suffix shown in the result
function palikaSuffix(type?: string) {
  const t = (type ?? "").toLowerCase()
  if (t.includes("sub")) return { np: "उपमहानगरपालिका", en: "Sub-Metropolitan City" }
  if (t.includes("metro")) return { np: "महानगरपालिका", en: "Metropolitan City" }
  if (t.includes("rural") || t.includes("gaun")) return { np: "गाउँपालिका", en: "Rural Municipality" }
  return { np: "नगरपालिका", en: "Municipality" }
}

export default function AddressConverter() {
  const [districts, setDistricts] = useState<District[]>([])
  const [vdcs, setVdcs] = useState<VDC[]>([])
  const [loadingDistricts, setLoadingDistricts] = useState(true)
  const [loadingVdcs, setLoadingVdcs] = useState(false)
  const [converting, setConverting] = useState(false)
  
  const [oldDistrict, setOldDistrict] = useState("")
  const [vdcName, setVdcName] = useState("")
  const [oldWard, setOldWard] = useState("")
  const [wardOptions, setWardOptions] = useState<string[]>([])
  const [result, setResult] = useState<ConversionResult | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    async function fetchDistricts() {
      try {
        const res = await fetch("https://shushant.com.np/api/address/districts?type=old")
        if (!res.ok) throw new Error("Failed to fetch")
        const data = await res.json()
        setDistricts(data.sort((a: District, b: District) => a.name.localeCompare(b.name)))
      } catch (err) {
        setError("Failed to load districts")
      }
      setLoadingDistricts(false)
    }
    fetchDistricts()
  }, [])

  const fetchVdcs = useCallback(async (district: string) => {
    if (!district) {
      setVdcs([])
      return
    }
    
    setLoadingVdcs(true)
    
    try {
      const res = await fetch("https://shushant.com.np/api/address/vdcs?district=" + encodeURIComponent(district))
      if (!res.ok) throw new Error("Failed to fetch")
      const data = await res.json()
      const sorted = data.sort((a: VDC, b: VDC) => a.name.localeCompare(b.name))
      setVdcs(sorted)
    } catch (err) {
      setError("Failed to load VDCs")
    }
    setLoadingVdcs(false)
  }, [])

  const handleDistrictChange = (newDistrict: string) => {
    setOldDistrict(newDistrict)
    setVdcName("")
    setOldWard("")
    setWardOptions([])
    setResult(null)
    setError("")
    if (newDistrict) {
      fetchVdcs(newDistrict)
    } else {
      setVdcs([])
    }
  }

  const selectVdc = async (name: string) => {
    setVdcName(name)
    setOldWard("")
    setWardOptions([])
    setResult(null)
    setError("")
    const vdc = vdcs.find((v) => v.name === name)
    if (!vdc) return
    try {
      const res = await fetch(
        "https://shushant.com.np/api/address/wards?district=" + encodeURIComponent(oldDistrict) + "&fuzzy_key=" + encodeURIComponent(vdc.fuzzy_key)
      )
      if (res.ok) {
        const wards: number[] = await res.json()
        setWardOptions(wards.map(String))
      }
    } catch {
      /* leave the free ward box in place */
    }
  }

  const convert = async () => {
    if (!oldDistrict || !vdcName || !oldWard) {
      setError("Please fill all fields")
      return
    }

    setError("")
    setResult(null)
    setConverting(true)

    try {
      const vdc = vdcs.find((v) => v.name === vdcName)
      if (!vdc) {
        setError("Please pick the VDC from the list.")
        setConverting(false)
        return
      }
      const res = await fetch(
        "https://shushant.com.np/api/address/convert?district=" +
        encodeURIComponent(oldDistrict) + "&fuzzy_key=" +
        encodeURIComponent(vdc.fuzzy_key) + "&ward=" + encodeURIComponent(oldWard)
      )
      if (res.status === 404) {
        setError("No mapping found for that VDC and ward.")
        setConverting(false)
        return
      }
      if (!res.ok) throw new Error("Conversion failed")
      const data = await res.json()
      
      if (data.error) {
        setError(data.error)
      } else {
        setResult(data)
      }
    } catch (err) {
      setError("Conversion failed. Please try again.")
    }
    setConverting(false)
  }

  const input =
    "w-full px-2 py-1.5 bg-[var(--paper)] border border-[var(--blue)] text-sm focus:outline-none focus:bg-[var(--card)] placeholder:text-[color-mix(in_srgb,var(--blue)_40%,transparent)] disabled:opacity-50 pr-6"
  const label = "block font-elite text-[11px] uppercase tracking-wider text-[var(--blue)] mb-1"

  return (
    <div className="w-full">
      <p className="text-xs text-[var(--text2)] mb-3">Old VDC / District / Ward &rarr; Nepal&apos;s new federal structure.</p>

      <div className="grid grid-cols-2 md:grid-cols-[1.2fr_1.4fr_0.6fr_auto] gap-2 items-end">
        <div>
          <label className={label}>Old district</label>
          {loadingDistricts ? (
            <div className="flex items-center gap-2 text-xs text-[var(--blue)] py-2">
              <Loader2 className="animate-spin" size={14} /> Loading...
            </div>
          ) : (
            <Combobox
              options={districts.map((d) => d.name)}
              value={oldDistrict}
              onChange={handleDistrictChange}
              placeholder="Search district"
              className={input}
            />
          )}
        </div>

        <div>
          <label className={label}>VDC name</label>
          <Combobox
            options={vdcs.map((v) => v.name)}
            value={vdcName}
            onChange={selectVdc}
            placeholder={loadingVdcs ? "Loading..." : "Search VDC"}
            disabled={loadingVdcs || !oldDistrict}
            className={input}
          />
        </div>

        <div>
          <label className={label}>Ward</label>
          {wardOptions.length > 0 ? (
            <Combobox options={wardOptions} value={oldWard} onChange={(v) => { setOldWard(v); setResult(null); setError("") }} placeholder="Ward" className={input} />
          ) : (
            <input type="number" value={oldWard} onChange={(e) => setOldWard(e.target.value)} placeholder="1-9" min="1" max="35" className={input} />
          )}
        </div>

        <button
          onClick={convert}
          disabled={converting || !oldDistrict || !vdcName || !oldWard || loadingVdcs}
          className="col-span-2 md:col-span-1 font-elite text-sm px-4 py-1.5 bg-[var(--blue)] text-[var(--paper)] border border-[var(--blue)] hover:bg-[var(--blue-link)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {converting ? <><Loader2 className="animate-spin" size={14} /> ...</> : "Convert"}
        </button>
      </div>

      {error && <p className="text-[var(--danger)] text-xs mt-3">{error}</p>}

      {result && (
        <div className="mt-3 px-3 py-2 border border-dashed border-[var(--blue)] bg-[var(--tint)]">
          {(() => {
            const suffix = palikaSuffix(result.palika_type)
            const palikaNp = result.new_palika_np || result.new_palika
            const palikaEn = result.new_palika
            return (
              <>
                <div className="font-elite text-base text-[var(--ink)] leading-snug">
                  {palikaNp.endsWith(suffix.np) ? palikaNp : palikaNp + " " + suffix.np}
                  <span className="text-[var(--blue)]">, वडा नं {result.new_ward_np || result.new_ward}</span>
                  , {result.new_district_np || result.new_district}
                </div>
                <div className="mt-1 text-xs text-[var(--text2)]">
                  {palikaEn} {suffix.en}, Ward {result.new_ward}, {result.new_district}
                </div>
              </>
            )
          })()}
        </div>
      )}
    </div>
  )
}
