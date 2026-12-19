'use client'

// PDF suite: everything runs in the browser. Files never leave the device.
import { useRef, useState } from "react"
import type { LucideIcon } from "lucide-react"
import { Combine, Scissors, Trash2, RotateCw, ArrowDownUp, Hash, Stamp, FileImage, Images, FileText, Minimize2, Info, Download } from "lucide-react"
import { btnCls, btnOnCls, inputCls, labelCls, Note, Err, ResultBox } from "./toolUi"

type Mode = "merge" | "split" | "remove" | "rotate" | "reverse" | "numbers" | "watermark" | "compress" | "pdf2jpg" | "jpg2pdf" | "text" | "info"

const TOOLS: { id: Mode; name: string; hint: string; icon: LucideIcon; multi?: boolean; accept: string }[] = [
  { id: "merge", name: "Merge", hint: "Join several PDFs into one, in the order listed.", icon: Combine, multi: true, accept: "application/pdf" },
  { id: "split", name: "Split / extract", hint: "Keep only the pages you pick, or get one PDF per range.", icon: Scissors, accept: "application/pdf" },
  { id: "remove", name: "Remove pages", hint: "Drop the pages you do not want.", icon: Trash2, accept: "application/pdf" },
  { id: "rotate", name: "Rotate", hint: "Turn all pages, or only the ones you pick.", icon: RotateCw, accept: "application/pdf" },
  { id: "reverse", name: "Reverse order", hint: "Put the last page first.", icon: ArrowDownUp, accept: "application/pdf" },
  { id: "numbers", name: "Page numbers", hint: "Add a number at the bottom of every page.", icon: Hash, accept: "application/pdf" },
  { id: "watermark", name: "Watermark", hint: "Stamp a label diagonally across every page.", icon: Stamp, accept: "application/pdf" },
  { id: "compress", name: "Compress", hint: "Shrink a heavy PDF by re-drawing its pages as images.", icon: Minimize2, accept: "application/pdf" },
  { id: "pdf2jpg", name: "PDF to JPG", hint: "Every page as a picture, bundled in a ZIP.", icon: FileImage, accept: "application/pdf" },
  { id: "jpg2pdf", name: "Images to PDF", hint: "JPG or PNG pictures into one PDF.", icon: Images, multi: true, accept: "image/jpeg,image/png" },
  { id: "text", name: "PDF to text", hint: "Pull the selectable text out as a .txt file.", icon: FileText, accept: "application/pdf" },
  { id: "info", name: "Info", hint: "Page count, size and document properties.", icon: Info, accept: "application/pdf" },
]

const kb = (n: number) => (n > 1048576 ? (n / 1048576).toFixed(2) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB")

// "1-3, 5, 8-" -> zero-based page indexes. Throws on junk.
function parseRanges(s: string, total: number): number[][] {
  const out: number[][] = []
  for (const part of s.split(",").map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d*)\s*-\s*(\d*)$/) || part.match(/^(\d+)$/)
    if (!m) throw new Error(`"${part}" is not a page or a range`)
    let a: number, b: number
    if (m.length === 2) a = b = +m[1]
    else { a = m[1] ? +m[1] : 1; b = m[2] ? +m[2] : total }
    if (a < 1 || b > total || a > b) throw new Error(`"${part}" is outside 1-${total}`)
    out.push(Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i))
  }
  if (!out.length) throw new Error("Enter at least one page, for example 1-3, 5")
  return out
}

function save(data: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist")
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString()
  return pdfjs
}

async function renderPages(buf: ArrayBuffer, scale: number, quality: number, onProgress: (i: number, n: number) => void) {
  const pdfjs = await loadPdfjs()
  const doc = await pdfjs.getDocument({ data: buf.slice(0) }).promise
  const out: { blob: Blob; w: number; h: number }[] = []
  for (let i = 1; i <= doc.numPages; i++) {
    onProgress(i, doc.numPages)
    const page = await doc.getPage(i)
    const vp = page.getViewport({ scale })
    const canvas = document.createElement("canvas")
    canvas.width = Math.ceil(vp.width)
    canvas.height = Math.ceil(vp.height)
    const ctx = canvas.getContext("2d")!
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise
    const blob: Blob = await new Promise((r) => canvas.toBlob((b) => r(b!), "image/jpeg", quality))
    out.push({ blob, w: vp.width / scale, h: vp.height / scale })
    canvas.width = canvas.height = 0
  }
  return out
}

export default function PdfSuite() {
  const [mode, setMode] = useState<Mode>("merge")
  const [files, setFiles] = useState<File[]>([])
  const [range, setRange] = useState("")
  const [deg, setDeg] = useState(90)
  const [mark, setMark] = useState("CONFIDENTIAL")
  const [quality, setQuality] = useState(0.6)
  const [perRange, setPerRange] = useState(false)
  const [busy, setBusy] = useState("")
  const [err, setErr] = useState("")
  const [msg, setMsg] = useState("")
  const [info, setInfo] = useState<[string, string][]>([])
  const input = useRef<HTMLInputElement>(null)
  const tool = TOOLS.find((t) => t.id === mode)!

  const pick = (m: Mode) => { setMode(m); setFiles([]); setErr(""); setMsg(""); setInfo([]) }
  const add = (list: FileList | File[]) => {
    const ok = Array.from(list).filter((f) => (tool.accept.includes("pdf") ? f.type === "application/pdf" || /\.pdf$/i.test(f.name) : /^image\/(jpeg|png)$/.test(f.type)))
    if (!ok.length) { setErr(tool.accept.includes("pdf") ? "That is not a PDF." : "Use JPG or PNG pictures."); return }
    setErr(""); setMsg("")
    setFiles((f) => (tool.multi ? [...f, ...ok] : ok.slice(0, 1)))
  }
  const move = (i: number, d: number) => setFiles((f) => { const n = [...f]; const j = i + d; if (j < 0 || j >= n.length) return f; [n[i], n[j]] = [n[j], n[i]]; return n })

  async function run() {
    setErr(""); setMsg(""); setInfo([])
    if (!files.length) { setErr("Add a file first."); return }
    setBusy("Working…")
    try {
      const { PDFDocument, degrees, StandardFonts, rgb } = await import("pdf-lib")
      const base = files[0].name.replace(/\.[^.]+$/, "")
      const buf = tool.accept.includes("pdf") ? await files[0].arrayBuffer() : new ArrayBuffer(0)
      const load = () => PDFDocument.load(buf, { ignoreEncryption: false })

      if (mode === "merge") {
        if (files.length < 2) throw new Error("Add at least two PDFs to merge.")
        const out = await PDFDocument.create()
        for (const f of files) {
          const d = await PDFDocument.load(await f.arrayBuffer())
          ;(await out.copyPages(d, d.getPageIndices())).forEach((p) => out.addPage(p))
        }
        const bytes = await out.save()
        save(bytes as BlobPart, "merged.pdf", "application/pdf")
        setMsg(`Merged ${files.length} files into merged.pdf (${out.getPageCount()} pages, ${kb(bytes.length)}).`)
      } else if (mode === "split" || mode === "remove") {
        const src = await load()
        const total = src.getPageCount()
        const groups = parseRanges(range, total)
        if (mode === "split" && perRange && groups.length > 1) {
          const JSZip = (await import("jszip")).default
          const zip = new JSZip()
          for (let g = 0; g < groups.length; g++) {
            const out = await PDFDocument.create()
            ;(await out.copyPages(src, groups[g])).forEach((p) => out.addPage(p))
            zip.file(`${base}-part${g + 1}.pdf`, await out.save())
          }
          save(await zip.generateAsync({ type: "blob" }), `${base}-split.zip`, "application/zip")
          setMsg(`Saved ${groups.length} PDFs in a ZIP.`)
        } else {
          const picked = new Set(groups.flat())
          const keep = mode === "split" ? groups.flat() : src.getPageIndices().filter((i) => !picked.has(i))
          if (!keep.length) throw new Error("That would remove every page.")
          const out = await PDFDocument.create()
          ;(await out.copyPages(src, keep)).forEach((p) => out.addPage(p))
          const bytes = await out.save()
          save(bytes as BlobPart, `${base}-${mode === "split" ? "extract" : "trimmed"}.pdf`, "application/pdf")
          setMsg(`${keep.length} of ${total} pages saved (${kb(bytes.length)}).`)
        }
      } else if (mode === "rotate") {
        const src = await load()
        const idx = range.trim() ? parseRanges(range, src.getPageCount()).flat() : src.getPageIndices()
        idx.forEach((i) => { const p = src.getPage(i); p.setRotation(degrees((p.getRotation().angle + deg) % 360)) })
        const bytes = await src.save()
        save(bytes as BlobPart, `${base}-rotated.pdf`, "application/pdf")
        setMsg(`Rotated ${idx.length} page${idx.length > 1 ? "s" : ""} by ${deg}°.`)
      } else if (mode === "reverse") {
        const src = await load()
        const out = await PDFDocument.create()
        ;(await out.copyPages(src, src.getPageIndices().reverse())).forEach((p) => out.addPage(p))
        const bytes = await out.save()
        save(bytes as BlobPart, `${base}-reversed.pdf`, "application/pdf")
        setMsg("Pages reversed.")
      } else if (mode === "numbers") {
        const src = await load()
        const font = await src.embedFont(StandardFonts.Helvetica)
        const n = src.getPageCount()
        src.getPages().forEach((p, i) => {
          const t = `${i + 1} / ${n}`
          const { width } = p.getSize()
          p.drawText(t, { x: width / 2 - font.widthOfTextAtSize(t, 10) / 2, y: 20, size: 10, font, color: rgb(0.2, 0.2, 0.2) })
        })
        const bytes = await src.save()
        save(bytes as BlobPart, `${base}-numbered.pdf`, "application/pdf")
        setMsg(`Numbered ${n} pages.`)
      } else if (mode === "watermark") {
        const text = mark.trim()
        if (!text) throw new Error("Type the watermark text.")
        if (/[^\x20-\x7e]/.test(text)) throw new Error("Watermark text must use plain English letters and digits.")
        const src = await load()
        const font = await src.embedFont(StandardFonts.HelveticaBold)
        src.getPages().forEach((p) => {
          const { width, height } = p.getSize()
          const size = Math.min(width / (text.length * 0.38), 90)
          const w = font.widthOfTextAtSize(text, size)
          p.drawText(text, { x: width / 2 - (w / 2) * Math.cos(Math.PI / 4), y: height / 2 - (w / 2) * Math.sin(Math.PI / 4), size, font, color: rgb(0.5, 0.5, 0.5), opacity: 0.3, rotate: degrees(45) })
        })
        const bytes = await src.save()
        save(bytes as BlobPart, `${base}-watermarked.pdf`, "application/pdf")
        setMsg("Watermark added to every page.")
      } else if (mode === "compress" || mode === "pdf2jpg") {
        const scale = mode === "compress" ? 1.3 : 2
        const q = mode === "compress" ? quality : 0.92
        const pages = await renderPages(buf, scale, q, (i, n) => setBusy(`Page ${i} of ${n}…`))
        if (mode === "pdf2jpg") {
          const JSZip = (await import("jszip")).default
          const zip = new JSZip()
          pages.forEach((p, i) => zip.file(`${base}-${String(i + 1).padStart(3, "0")}.jpg`, p.blob))
          save(await zip.generateAsync({ type: "blob" }), `${base}-jpg.zip`, "application/zip")
          setMsg(`${pages.length} pages saved as JPG in a ZIP.`)
        } else {
          const out = await PDFDocument.create()
          for (const p of pages) {
            const img = await out.embedJpg(await p.blob.arrayBuffer())
            out.addPage([p.w, p.h]).drawImage(img, { x: 0, y: 0, width: p.w, height: p.h })
          }
          const bytes = await out.save()
          save(bytes as BlobPart, `${base}-compressed.pdf`, "application/pdf")
          setMsg(bytes.length < files[0].size ? `${kb(files[0].size)} → ${kb(bytes.length)}. Text is no longer selectable.` : `Result is ${kb(bytes.length)}, not smaller than the original (${kb(files[0].size)}). Try a lower quality; the original was likely already light.`)
        }
      } else if (mode === "jpg2pdf") {
        const out = await PDFDocument.create()
        for (const f of files) {
          const b = await f.arrayBuffer()
          const img = f.type === "image/png" ? await out.embedPng(b) : await out.embedJpg(b)
          out.addPage([img.width, img.height]).drawImage(img, { x: 0, y: 0, width: img.width, height: img.height })
        }
        const bytes = await out.save()
        save(bytes as BlobPart, "images.pdf", "application/pdf")
        setMsg(`${files.length} picture${files.length > 1 ? "s" : ""} in images.pdf (${kb(bytes.length)}).`)
      } else if (mode === "text") {
        const pdfjs = await loadPdfjs()
        const doc = await pdfjs.getDocument({ data: buf.slice(0) }).promise
        let all = ""
        for (let i = 1; i <= doc.numPages; i++) {
          setBusy(`Page ${i} of ${doc.numPages}…`)
          const tc = await (await doc.getPage(i)).getTextContent()
          all += `--- Page ${i} ---\n` + tc.items.map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : "")).join("") + "\n\n"
        }
        if (all.replace(/--- Page \d+ ---|\s/g, "") === "") throw new Error("No selectable text here. It is probably a scan.")
        save(all, `${base}.txt`, "text/plain;charset=utf-8")
        setMsg(`Text from ${doc.numPages} pages saved.`)
      } else if (mode === "info") {
        const src = await load()
        const p = src.getPage(0).getSize()
        const d = (x?: Date) => (x ? x.toLocaleString() : "—")
        setInfo([
          ["File", files[0].name], ["Size", kb(files[0].size)], ["Pages", String(src.getPageCount())],
          ["First page", `${Math.round(p.width)} × ${Math.round(p.height)} pt`],
          ["Title", src.getTitle() || "—"], ["Author", src.getAuthor() || "—"], ["Creator", src.getCreator() || "—"],
          ["Producer", src.getProducer() || "—"], ["Created", d(src.getCreationDate())], ["Modified", d(src.getModificationDate())],
        ])
      }
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e)
      setErr(/encrypt/i.test(m) ? "This PDF is password protected. Unlock it first." : m)
    } finally {
      setBusy("")
    }
  }

  const needsRange = mode === "split" || mode === "remove" || mode === "rotate"

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="PDF tools">
        {TOOLS.map((t) => {
          const Icon = t.icon
          return (
            <button key={t.id} role="tab" aria-selected={mode === t.id} onClick={() => pick(t.id)} className={(mode === t.id ? btnOnCls : btnCls) + " inline-flex items-center gap-1.5 !px-3"}>
              <Icon className="w-4 h-4" aria-hidden /> {t.name}
            </button>
          )
        })}
      </div>
      <p className="text-sm mb-3">{tool.hint} <span className="text-[var(--text2)]">Files stay on your device.</span></p>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); add(e.dataTransfer.files) }}
        className="border-2 border-dashed border-[var(--blue)] bg-[var(--tint)] p-5 text-center"
      >
        <button onClick={() => input.current?.click()} className={btnCls}>Choose {tool.multi ? "files" : "a file"}</button>
        <span className="block text-xs text-[var(--text2)] mt-2">or drop {tool.accept.includes("pdf") ? "PDF" : "JPG / PNG"} here</span>
        <input ref={input} type="file" hidden multiple={tool.multi} accept={tool.accept} onChange={(e) => { if (e.target.files) add(e.target.files); e.target.value = "" }} />
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {files.map((f, i) => (
            <li key={f.name + i} className="flex items-center gap-2 px-3 py-1.5 border-2 border-[var(--ink)] bg-[var(--card)] text-sm">
              <span className="truncate flex-1">{f.name}</span>
              <span className="text-xs text-[var(--text2)]">{kb(f.size)}</span>
              {tool.multi && files.length > 1 && (
                <>
                  <button aria-label="Move up" onClick={() => move(i, -1)} className="px-1">↑</button>
                  <button aria-label="Move down" onClick={() => move(i, 1)} className="px-1">↓</button>
                </>
              )}
              <button aria-label={"Remove " + f.name} onClick={() => setFiles((x) => x.filter((_, j) => j !== i))} className="px-1">✕</button>
            </li>
          ))}
        </ul>
      )}

      {needsRange && (
        <div className="mt-4">
          <label className={labelCls} htmlFor="pdf-range">{mode === "rotate" ? "Pages (leave empty for all)" : mode === "remove" ? "Pages to remove" : "Pages to keep"}</label>
          <input id="pdf-range" value={range} onChange={(e) => setRange(e.target.value)} placeholder="e.g. 1-3, 5, 8-" className={inputCls} />
          {mode === "split" && (
            <label className="flex items-center gap-2 text-sm mt-2">
              <input type="checkbox" checked={perRange} onChange={(e) => setPerRange(e.target.checked)} /> One separate PDF for each range (ZIP)
            </label>
          )}
        </div>
      )}
      {mode === "rotate" && (
        <div className="mt-3 flex gap-2">
          {[90, 180, 270].map((d) => <button key={d} onClick={() => setDeg(d)} aria-pressed={deg === d} className={deg === d ? btnOnCls : btnCls}>{d}°</button>)}
        </div>
      )}
      {mode === "watermark" && (
        <div className="mt-4">
          <label className={labelCls} htmlFor="pdf-mark">Watermark text</label>
          <input id="pdf-mark" value={mark} onChange={(e) => setMark(e.target.value)} className={inputCls} />
        </div>
      )}
      {mode === "compress" && (
        <div className="mt-4">
          <label className={labelCls} htmlFor="pdf-q">Quality: {Math.round(quality * 100)}%</label>
          <input id="pdf-q" type="range" min={0.2} max={0.9} step={0.05} value={quality} onChange={(e) => setQuality(+e.target.value)} className="w-full" />
          <Note>Pages become pictures, so text can no longer be selected or searched. Best for scans and photo-heavy files.</Note>
        </div>
      )}

      <div className="mt-4 flex items-center gap-3">
        <button onClick={run} disabled={!!busy} className={btnOnCls + " inline-flex items-center gap-1.5 disabled:opacity-60"}>
          <Download className="w-4 h-4" aria-hidden /> {busy || (mode === "info" ? "Read info" : "Make it")}
        </button>
        {files.length > 0 && !busy && <button onClick={() => { setFiles([]); setMsg(""); setErr(""); setInfo([]) }} className="text-sm underline">Clear</button>}
      </div>

      {err && <Err>{err}</Err>}
      {msg && <ResultBox><span className="text-sm" role="status">{msg}</span></ResultBox>}
      {info.length > 0 && (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm border-2 border-[var(--ink)] bg-[var(--tint)] p-3">
          {info.map(([k, v]) => (<><dt key={k} className="font-elite font-bold text-xs uppercase text-[var(--blue)]">{k}</dt><dd key={k + "v"} className="break-words">{v}</dd></>))}
        </dl>
      )}
    </div>
  )
}
