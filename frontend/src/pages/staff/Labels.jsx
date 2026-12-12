import { useEffect, useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import api, { errMsg } from '../../api'
import { Alert, PageTitle, Spinner, btnGhost, btnPill, inputCls } from '../../ui.jsx'
import { toastOk, warn } from '../../alert.js'

export default function Labels() {
  const [rows, setRows] = useState(null)
  const [bookId, setBookId] = useState('')
  const [sel, setSel] = useState(new Set())
  const [err, setErr] = useState('')
  const [modal, setModal] = useState(false)
  const [salinan, setSalinan] = useState(1)
  const [extra, setExtra] = useState([]) // kode manual tambahan
  const [draft, setDraft] = useState({ salinan: 1, extra: '' })

  useEffect(() => {
    api
      .get('/staff/copies/labels')
      .then((r) => {
        setRows(r.data)
        setSel(new Set(r.data.map((x) => x.id)))
      })
      .catch((e) => setErr(errMsg(e)))
  }, [])

  const books = useMemo(() => {
    const m = new Map()
    rows?.forEach((r) => m.set(r.book_id, r.book.judul))
    return [...m]
  }, [rows])

  const visible = (rows || []).filter((r) => !bookId || String(r.book_id) === bookId)

  const toggle = (id) => {
    const s = new Set(sel)
    s.has(id) ? s.delete(id) : s.add(id)
    setSel(s)
  }
  const selectAll = () => setSel(new Set([...sel, ...visible.map((r) => r.id)]))
  const unselectAll = () => {
    const s = new Set(sel)
    visible.forEach((r) => s.delete(r.id))
    setSel(s)
  }

  // Daftar label yang akan dicetak (dengan jumlah salinan)
  const printList = useMemo(() => {
    const out = []
    visible.filter((r) => sel.has(r.id)).forEach((r) => {
      for (let i = 0; i < salinan; i++) out.push({ key: `${r.id}-${i}`, value: r.qr_code_hash, kode: r.kode_eksemplar, judul: r.book.judul, rak: r.book.kode_rak })
    })
    extra.forEach((c, n) => {
      for (let i = 0; i < salinan; i++) out.push({ key: `x${n}-${i}`, value: c, kode: c, judul: 'Kode manual', rak: '' })
    })
    return out
  }, [visible, sel, salinan, extra])

  const openModal = () => {
    setDraft({ salinan, extra: extra.join('\n') })
    setModal(true)
  }
  const saveModal = (e) => {
    e.preventDefault()
    const n = Math.min(10, Math.max(1, Number(draft.salinan) || 1))
    setSalinan(n)
    setExtra([...new Set(draft.extra.split('\n').map((s) => s.trim()).filter(Boolean))])
    setModal(false)
    toastOk('Pengaturan cetak disimpan')
  }

  const doPrint = () => {
    if (printList.length === 0) return warn('Belum ada label dipilih', 'Pilih minimal satu eksemplar atau tambahkan kode manual.')
    window.print()
  }

  if (err) return <Alert>{err}</Alert>
  if (!rows) return <Spinner />

  return (
    <div className="mx-auto max-w-6xl">
      <div className="no-print">
        <PageTitle sub="Tempel stiker ini pada fisik buku. Isi QR = hash unik eksemplar (dipindai saat Scan 2).">Cetak Label QR</PageTitle>
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <select className={`${inputCls} max-w-md`} value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">Semua buku ({rows.length} eksemplar)</option>
            {books.map(([id, judul]) => <option key={id} value={id}>{judul}</option>)}
          </select>
          <button className={btnGhost} onClick={selectAll}>Pilih Semua (Select All)</button>
          <button className={btnGhost} onClick={unselectAll}>Batal Pilih Semua (Unselect All)</button>
          <button className={btnGhost} onClick={openModal}>⚙ Input / Pengaturan Cetak QR</button>
          <button className={btnPill} onClick={doPrint}>🖨 Cetak ({printList.length} label)</button>
        </div>
        <p className="mb-4 text-xs text-charcoal/60">
          Terpilih {visible.filter((r) => sel.has(r.id)).length} dari {visible.length} eksemplar · {salinan} salinan per label{extra.length ? ` · ${extra.length} kode manual` : ''}
        </p>
      </div>

      {/* Tampilan layar: semua eksemplar + checkbox */}
      <div className="no-print grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((r) => {
          const on = sel.has(r.id)
          return (
            <label key={r.id} className={`cursor-pointer rounded-lg border border-dashed border-charcoal/40 bg-white p-3 text-center transition ${on ? '' : 'opacity-40'}`}>
              <div className="mb-1 flex justify-end"><input type="checkbox" checked={on} onChange={() => toggle(r.id)} /></div>
              <QRCodeSVG value={r.qr_code_hash} size={110} className="mx-auto" fgColor="#000" />
              <div className="mt-2 font-mono text-xs font-bold">{r.kode_eksemplar}</div>
              <div className="line-clamp-2 text-[10px] leading-tight">{r.book.judul}</div>
              <div className="mt-0.5 text-[10px] font-semibold">{r.book.kode_rak}</div>
            </label>
          )
        })}
      </div>

      {/* Area cetak: hanya label terpilih sesuai jumlah salinan */}
      <div className="hidden grid-cols-3 gap-2 print:grid">
        {printList.map((l) => (
          <div key={l.key} className="break-inside-avoid rounded-lg border border-dashed border-black p-3 text-center">
            <div className="mb-1 text-[9px] font-bold uppercase tracking-widest">UTB-Book</div>
            <QRCodeSVG value={l.value} size={110} className="mx-auto" fgColor="#000" />
            <div className="mt-2 font-mono text-xs font-bold">{l.kode}</div>
            <div className="line-clamp-2 text-[10px] leading-tight">{l.judul}</div>
            {l.rak && <div className="mt-0.5 text-[10px] font-semibold">{l.rak}</div>}
          </div>
        ))}
      </div>

      {modal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4" onClick={() => setModal(false)}>
          <form onSubmit={saveModal} onClick={(e) => e.stopPropagation()} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="font-serif text-2xl text-aksen">Pengaturan Cetak QR</h2>
            <label className="block text-sm">
              <span className="mb-1 block font-semibold">Jumlah salinan per label (1–10)</span>
              <input type="number" min="1" max="10" className={inputCls} value={draft.salinan} onChange={(e) => setDraft({ ...draft, salinan: e.target.value })} />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-semibold">Tambah kode QR manual <span className="font-normal text-charcoal/50">(satu kode per baris)</span></span>
              <textarea rows={4} className={inputCls} placeholder={'UTB-BK001-C3\nUTB-MHS-25552011153'} value={draft.extra} onChange={(e) => setDraft({ ...draft, extra: e.target.value })} />
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" className={btnGhost} onClick={() => setModal(false)}>Batal</button>
              <button className={btnPill}>Simpan</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
