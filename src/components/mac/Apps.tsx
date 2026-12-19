'use client'

import { useEffect, useRef, useState, type CSSProperties } from "react"
import type { Wallpaper } from "./wallpapers"
import { sfx } from "../sounds"

type Tool = { name: string; desc: string; cat: string }
type Proj = { title: string; category: string; desc: string; link: string; tags: string }
type Sk = { name: string; desc: string }

// ---------- Terminal
export function TerminalApp(p: {
  tools: Tool[]; projects: Proj[]; skills: Sk[]; email: string; posts: { date: string; text: string }[]
  onOpenTool: (i: number) => void; setTheme: (t: "light" | "dark") => void; onOpenWindow: (k: "about" | "settings" | "notes") => void
}) {
  type L = { k: "in" | "out"; s: string }
  const [lines, setLines] = useState<L[]>([{ k: "out", s: "Last login: " + new Date().toDateString() + " on ttys001\nType help to see what you can do." }])
  const [v, setV] = useState("")
  const hist = useRef<string[]>([]); const hi = useRef(-1)
  const box = useRef<HTMLDivElement>(null); const inp = useRef<HTMLInputElement>(null)
  useEffect(() => { box.current?.scrollTo({ top: 1e6 }) }, [lines])

  const run = (raw: string) => {
    const cmd = raw.trim()
    const out: string[] = []
    const [c, ...rest] = cmd.split(/\s+/); const arg = rest.join(" ")
    switch ((c || "").toLowerCase()) {
      case "": break
      case "help": out.push("about  whoami  projects  skills  tools  notes  contact  open <tool>  theme <dark|light>  settings  date  clear"); break
      case "whoami": out.push("shushant"); break
      case "about": out.push("Shushant Sigdel · Kathmandu. Project and program manager by day, hobby developer by night.", "I build tiny tools for real life: Nepali dates, address data, PDF and money helpers."); p.onOpenWindow("about"); break
      case "projects": p.projects.forEach((x) => out.push(`• ${x.title} (${x.category}) ${x.link}`)); break
      case "skills": p.skills.forEach((x) => out.push(`• ${x.name}: ${x.desc}`)); break
      case "tools": out.push(p.tools.map((t) => t.name).join(", ")); break
      case "ls": out.push("Nepali  PDF  Text  Money  Study  Lookups  Projects  Skills  Notes"); break
      case "notes": if (!p.posts.length) out.push("No notes yet."); p.posts.slice(0, 5).forEach((x) => out.push(`${x.date}  ${x.text.split("\n")[0].slice(0, 90)}`)); break
      case "contact": out.push("Email: " + p.email); break
      case "date": out.push(new Date().toString()); break
      case "echo": out.push(arg); break
      case "settings": p.onOpenWindow("settings"); out.push("Opening System Settings…"); break
      case "theme": if (arg === "dark" || arg === "light") { p.setTheme(arg); out.push("Appearance: " + arg) } else out.push("usage: theme dark|light"); break
      case "open": {
        const i = p.tools.findIndex((t) => arg && t.name.toLowerCase().includes(arg.toLowerCase()))
        if (i >= 0) { out.push("Opening " + p.tools[i].name + "…"); p.onOpenTool(i) } else out.push(arg ? `no tool matches "${arg}". Try: tools` : "usage: open <tool>")
        break
      }
      case "sudo": out.push("shushant is not in the sudoers file. This incident will be reported."); break
      case "clear": setLines([]); return
      default: out.push(`zsh: command not found: ${c}`)
    }
    setLines((l) => [...l, { k: "in" as const, s: cmd }, ...out.map((s) => ({ k: "out" as const, s }))].slice(-300))
  }

  return (
    <div className="mt" ref={box} onClick={() => inp.current?.focus()}>
      {lines.map((l, i) => <pre key={i} className={l.k === "in" ? "mt-in" : "mt-out"}>{l.k === "in" ? <><span>shushant@kathmandu ~ %</span> {l.s}</> : l.s}</pre>)}
      <form className="mt-row" onSubmit={(e) => { e.preventDefault(); sfx("tink"); if (v.trim()) { hist.current.push(v); hi.current = -1 } run(v); setV("") }}>
        <span>shushant@kathmandu ~ %</span>
        <input ref={inp} value={v} onChange={(e) => setV(e.target.value)} aria-label="Terminal input" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={200}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" && hist.current.length) { e.preventDefault(); hi.current = hi.current < 0 ? hist.current.length - 1 : Math.max(0, hi.current - 1); setV(hist.current[hi.current]) }
            if (e.key === "ArrowDown" && hi.current >= 0) { e.preventDefault(); hi.current++; setV(hi.current >= hist.current.length ? "" : hist.current[hi.current]); if (hi.current >= hist.current.length) hi.current = -1 }
          }} />
      </form>
    </div>
  )
}

// ---------- Mail
export function MailApp({ to }: { to: string }) {
  const [subject, setSubject] = useState(""); const [msg, setMsg] = useState(""); const [sent, setSent] = useState(false)
  return (
    <form className="ml" onSubmit={(e) => {
      e.preventDefault()
      if (!msg.trim()) return
      sfx("glass"); setSent(true)
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject.trim().slice(0, 120))}&body=${encodeURIComponent(msg.slice(0, 1500))}`
    }}>
      <div className="ml-row"><label>To:</label><span>{to}</span></div>
      <div className="ml-row"><label htmlFor="ml-s">Subject:</label><input id="ml-s" value={subject} onChange={(e) => { setSubject(e.target.value); setSent(false) }} maxLength={120} placeholder="Say hello" /></div>
      <textarea value={msg} onChange={(e) => { setMsg(e.target.value); setSent(false) }} maxLength={1500} placeholder="Write your message…" aria-label="Message" />
      <div className="ml-foot"><small>{sent ? "Opening your mail app to send it." : "Sending opens your own mail app."}</small><button type="submit" className="mac-btn" disabled={!msg.trim()}>Send</button></div>
    </form>
  )
}

// ---------- System Settings
export function SettingsApp(p: {
  theme: "light" | "dark"; onTheme: (t: "light" | "dark", e: React.MouseEvent) => void
  wallpapers: Wallpaper[]; wallpaper: string; onWallpaper: (id: string) => void
  sound: boolean; onSound: (on: boolean) => void
}) {
  const [pane, setPane] = useState<"appearance" | "wallpaper" | "sound" | "about">("appearance")
  const items: [typeof pane, string][] = [["appearance", "Appearance"], ["wallpaper", "Wallpaper"], ["sound", "Sound"], ["about", "About"]]
  return (
    <div className="st">
      <nav className="st-side" aria-label="Settings">
        {items.map(([id, l]) => <button key={id} data-on={pane === id || undefined} onClick={() => { sfx("tink"); setPane(id) }}>{l}</button>)}
      </nav>
      <div className="st-main">
        {pane === "appearance" && (
          <>
            <h3>Appearance</h3>
            <div className="st-seg" role="group" aria-label="Appearance">
              {(["light", "dark"] as const).map((t) => (
                <button key={t} aria-pressed={p.theme === t} onClick={(e) => p.onTheme(t, e)}>
                  <span className={"st-prev " + t} aria-hidden="true"><i /><i /><i /></span>{t === "light" ? "Light" : "Dark"}
                </button>
              ))}
            </div>
          </>
        )}
        {pane === "wallpaper" && (
          <>
            <h3>Wallpaper</h3>
            <div className="st-wp">
              {p.wallpapers.map((w) => (
                <button key={w.id} aria-pressed={p.wallpaper === w.id} onClick={() => { sfx("pop"); p.onWallpaper(w.id) }} style={{ ["--wp" as string]: w.css } as CSSProperties}>
                  <span aria-hidden="true" /><b>{w.name}</b>
                </button>
              ))}
            </div>
          </>
        )}
        {pane === "sound" && (
          <>
            <h3>Sound</h3>
            <label className="st-row"><span>Interface sound effects<small>Clicks, pops and chimes as you use the desktop</small></span>
              <input type="checkbox" role="switch" checked={p.sound} onChange={(e) => p.onSound(e.target.checked)} /></label>
          </>
        )}
        {pane === "about" && (
          <>
            <h3>About</h3>
            <p className="st-about"><b>shushant.com.np</b><br />A portfolio dressed as a Mac. Tools, notes and projects by Shushant Sigdel, Kathmandu.</p>
          </>
        )}
      </div>
    </div>
  )
}
