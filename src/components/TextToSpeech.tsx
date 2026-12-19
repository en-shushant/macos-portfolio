'use client'

import { useEffect, useState } from "react"
import Combobox from "./Combobox"
import { btnCls, Field, inputCls, labelCls, Note } from "./toolUi"

export default function TextToSpeech() {
  const [supported, setSupported] = useState(true)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceURI, setVoiceURI] = useState("")
  const [text, setText] = useState("")
  const [rate, setRate] = useState(1)
  const [pitch, setPitch] = useState(1)
  const [speaking, setSpeaking] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) { setSupported(false); return }
    const load = () => setVoices(window.speechSynthesis.getVoices())
    load()
    window.speechSynthesis.addEventListener("voiceschanged", load)
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", load); window.speechSynthesis.cancel() }
  }, [])

  // Pick a sensible voice: Nepali for Devanagari text (or Hindi as the closest), otherwise the default
  const isDevanagari = /[ऀ-ॿ]/.test(text)
  const auto = isDevanagari ? (voices.find((v) => v.lang.toLowerCase().startsWith("ne")) ?? voices.find((v) => v.lang.toLowerCase().startsWith("hi"))) : voices.find((v) => v.default)
  const chosen = voices.find((v) => v.voiceURI === voiceURI) ?? auto

  const speak = () => {
    if (!text.trim()) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    if (chosen) { u.voice = chosen; u.lang = chosen.lang }
    else if (isDevanagari) u.lang = "ne-NP"
    u.rate = rate
    u.pitch = pitch
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    setSpeaking(true)
    window.speechSynthesis.speak(u)
  }
  const stop = () => { window.speechSynthesis.cancel(); setSpeaking(false) }

  if (!supported) return <p className="text-sm text-[var(--danger)]">Your browser does not support text to speech.</p>

  return (
    <div className="w-full">
      <label className={labelCls}>Text to read</label>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Type or paste English or Nepali text..." className={inputCls + " resize-y"} />
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Field label={`Voice${chosen && !voiceURI ? " (auto)" : ""}`}>
          <Combobox
            options={voices.map((v) => ({ value: v.voiceURI, label: `${v.name} (${v.lang})` }))}
            value={chosen?.voiceURI ?? ""}
            onChange={setVoiceURI}
            placeholder="Default voice"
            capitalize={false}
            className={inputCls}
            aria-label="Voice"
          />
        </Field>
        <Field label={`Speed ${rate.toFixed(1)}x`}><input type="range" min="0.5" max="2" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[var(--blue)]" /></Field>
        <Field label={`Pitch ${pitch.toFixed(1)}`}><input type="range" min="0.5" max="2" step="0.1" value={pitch} onChange={(e) => setPitch(Number(e.target.value))} className="w-full accent-[var(--blue)]" /></Field>
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={speak} className="font-elite text-sm px-4 py-1.5 bg-[var(--blue)] text-[var(--paper)] border border-[var(--blue)] hover:opacity-90" disabled={!text.trim()}>▶ Speak</button>
        <button onClick={stop} className={btnCls} disabled={!speaking}>stop</button>
      </div>
      <Note>{isDevanagari && !voices.some((v) => /^(ne|hi)/i.test(v.lang)) ? "No Nepali or Hindi voice is installed on this device, so the reading may sound wrong. " : ""}Voices come from your device and browser, so they differ between phones and computers.</Note>
    </div>
  )
}
