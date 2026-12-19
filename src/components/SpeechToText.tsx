'use client'

import { useEffect, useRef, useState } from "react"
import CopyButton from "./CopyButton"
import { btnCls, btnOnCls, inputCls, labelCls, Note } from "./toolUi"

// Minimal typing for the browser API (not in the default TS DOM lib)
type Rec = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; onresult: ((e: any) => void) | null; onend: (() => void) | null; onerror: ((e: any) => void) | null }

export default function SpeechToText() {
  const [supported, setSupported] = useState(true)
  const [lang, setLang] = useState<"ne-NP" | "en-US">("ne-NP")
  const [listening, setListening] = useState(false)
  const [final, setFinal] = useState("")
  const [interim, setInterim] = useState("")
  const [error, setError] = useState("")
  const rec = useRef<Rec | null>(null)

  useEffect(() => {
    const W = window as any
    if (!(W.SpeechRecognition || W.webkitSpeechRecognition)) setSupported(false)
    return () => rec.current?.stop()
  }, [])

  const start = () => {
    const W = window as any
    const R = W.SpeechRecognition || W.webkitSpeechRecognition
    const r: Rec = new R()
    r.lang = lang
    r.continuous = true
    r.interimResults = true
    r.onresult = (e: any) => {
      let fin = "", tmp = ""
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) fin += t + " "
        else tmp += t
      }
      if (fin) setFinal((p) => p + fin)
      setInterim(tmp)
    }
    r.onerror = (e: any) => { setError(e.error === "not-allowed" ? "Microphone permission was denied." : e.error === "no-speech" ? "" : "Speech recognition error: " + e.error); setListening(false) }
    r.onend = () => { setListening(false); setInterim("") }
    setError("")
    rec.current = r
    r.start()
    setListening(true)
  }
  const stop = () => { rec.current?.stop(); setListening(false) }

  if (!supported) return <p className="text-sm text-[var(--danger)]">Speech recognition works in Chrome and Edge. Please open this page there.</p>

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <p className="text-xs text-[var(--text2)]">Speak and see your words as text.</p>
        <div className="flex gap-2">
          <button onClick={() => !listening && setLang("ne-NP")} className={lang === "ne-NP" ? btnOnCls : btnCls}>नेपाली</button>
          <button onClick={() => !listening && setLang("en-US")} className={lang === "en-US" ? btnOnCls : btnCls}>English</button>
        </div>
      </div>
      <div className="flex gap-2 mb-3">
        {!listening
          ? <button onClick={start} className="font-elite text-sm px-4 py-1.5 bg-[var(--blue)] text-[var(--paper)] border border-[var(--blue)] hover:opacity-90">● Start listening</button>
          : <button onClick={stop} className="font-elite text-sm px-4 py-1.5 bg-[var(--danger)] text-[var(--paper)] border border-[var(--danger)] animate-pulse">■ Stop</button>}
        <button onClick={() => { setFinal(""); setInterim("") }} className={btnCls}>clear</button>
        <CopyButton text={final + interim} />
      </div>
      <label className={labelCls}>Transcript</label>
      <textarea value={final + interim} onChange={(e) => { setFinal(e.target.value); setInterim("") }} rows={5} className={inputCls + " resize-y"} placeholder="Your words appear here..." />
      {error && <p className="text-[var(--danger)] text-xs mt-2" role="alert">{error}</p>}
      <Note>Privacy: in Chrome and Edge your voice is sent to the browser maker&apos;s speech service to be converted, so it is not processed only on your device. Accuracy for Nepali varies. You can edit the text above.</Note>
    </div>
  )
}
