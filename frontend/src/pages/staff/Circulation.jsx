import { useState } from 'react'
import api, { errMsg, rupiah, tgl } from '../../api'
import { Alert, Badge, PageTitle, WaLink, btnGhost, btnPill, card, inputCls } from '../../ui.jsx'
import { confirmBox, fail, ok, warn } from '../../alert.js'
import Scanner from './Scanner.jsx'

const KONDISI = [
  ['bagus', 'Bagus'],
  ['rusak_ringan', 'Rusak ringan'],
  ['rusak_berat', 'Rusak berat (akun diblokir)'],
  ['hilang', 'Hilang (akun diblokir)'],
]

export default function Circulation() {
  const [mode, setMode] = useState('pinjam')
  const [info, setInfo] = useState(null)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const [copyCode, setCopyCode] = useState('')
  const [kondisi, setKondisi] = useState('bagus')
  const [lunas, setLunas] = useState(false)

  const flash = (type, text) => setMsg({ type, text })

  const scanMember = async (code) => {
    setMsg(null)
    try {
      setInfo((await api.post('/staff/circulation/scan-member', { code })).data)
    } catch (e) {
      setInfo(null)
      flash('error', errMsg(e))
    }
  }

  const checkout = async (code) => {
    if (!info) return
    setBusy(true)
    setMsg(null)
    try {
      const { data } = await api.post('/staff/circulation/checkout', { member_code: info.member.qr_member_code, copy_code: code })
      flash('ok', `${data.message} (${data.tipe}) — ${data.loan.book_copy.book.judul}, jatuh tempo ${tgl(data.loan.tanggal_jatuh_tempo)}`)
      ok('Peminjaman dicatat', `${data.loan.book_copy.book.judul} → ${data.loan.user.nama}. Jatuh tempo ${tgl(data.loan.tanggal_jatuh_tempo)} (${data.tipe}).`)
      await scanMember(info.member.qr_member_code)
    } catch (e) {
      flash('error', errMsg(e))
      fail(errMsg(e), 'Peminjaman ditolak')
    } finally {
      setBusy(false)
    }
  }

  const doReturn = async () => {
    if (!(await confirmBox('Proses pengembalian?', `Kondisi buku: ${kondisi.replace('_', ' ')}${lunas ? ' · denda dilunasi di tempat' : ''}.`, 'Ya, proses'))) return
    setBusy(true)
    setMsg(null)
    try {
      const { data } = await api.post('/staff/circulation/return', { copy_code: copyCode, kondisi, lunas })
      const txt = `${data.message} ${data.catatan.join(' · ')}${data.member.is_blocked ? ` Akun ${data.member.nama} TERBLOKIR.` : ''}`
      flash(data.member.is_blocked ? 'warn' : 'ok', txt)
      if (data.member.is_blocked) warn('Pengembalian dicatat — akun terblokir', txt)
      else ok('Pengembalian dicatat', txt)
      setCopyCode('')
      setKondisi('bagus')
      setLunas(false)
    } catch (e) {
      flash('error', errMsg(e))
      fail(errMsg(e), 'Pengembalian gagal')
    } finally {
      setBusy(false)
    }
  }

  const switchMode = (m) => {
    setMode(m)
    setMsg(null)
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle sub="Peminjaman memerlukan 2x scan: QR Anggota, lalu QR stiker buku.">Meja Sirkulasi</PageTitle>
      <div className="mb-6 inline-flex rounded-full border border-garis bg-white p-1">
        {[['pinjam', 'Peminjaman'], ['kembali', 'Pengembalian']].map(([k, l]) => (
          <button key={k} onClick={() => switchMode(k)} className={`cursor-pointer rounded-full px-6 py-2 text-sm font-semibold transition ${mode === k ? 'bg-aksen text-white' : 'text-charcoal/70'}`}>{l}</button>
        ))}
      </div>

      <div className="mb-5"><Alert type={msg?.type}>{msg?.text}</Alert></div>

      {mode === 'pinjam' ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className={`${card} p-6`}>
            <StepTitle n={1} done={!!info}>Scan QR Anggota</StepTitle>
            <Scanner label="Pindai kartu anggota mahasiswa" placeholder="UTB-MHS-… atau NIM" onResult={scanMember} />
            {info && (
              <div className="mt-5 rounded-xl bg-krem p-4 text-sm">
                <div className="flex items-center justify-between">
                  <b>{info.member.nama}</b>
                  <button className="cursor-pointer text-xs text-charcoal/50 underline" onClick={() => setInfo(null)}>ganti</button>
                </div>
                <div className="text-xs text-charcoal/60">NIM {info.member.nim}</div>
                <div className="mt-1"><WaLink no={info.member.no_wa} /></div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge color="#1E56A0">Kuota {info.kuota.terpakai}/{info.kuota.maksimal}</Badge>
                  {info.member.is_blocked && <Badge color="#D94E34">TERBLOKIR</Badge>}
                  {info.booking_aktif.length > 0 && <Badge color="#9E4770">{info.booking_aktif.length} booking aktif</Badge>}
                </div>
                {info.member.is_blocked && <p className="mt-2 text-xs text-terakota">{info.member.blocked_reason}</p>}
                {info.booking_aktif.map((b) => (
                  <div key={b.id} className="mt-2 text-xs">📌 Booking: {b.book_copy.book.judul} <span className="font-mono text-charcoal/50">({b.book_copy.kode_eksemplar})</span></div>
                ))}
                {info.pinjaman_aktif.map((l) => (
                  <div key={l.id} className="mt-1 text-xs">📖 Dipinjam: {l.book_copy.book.judul} · tempo {tgl(l.tanggal_jatuh_tempo)}</div>
                ))}
              </div>
            )}
          </div>

          <div className={`${card} p-6 ${info ? '' : 'pointer-events-none opacity-50'}`}>
            <StepTitle n={2}>Scan QR Buku</StepTitle>
            <Scanner label="Pindai stiker QR pada buku" placeholder="Kode eksemplar, mis. UTB-BK001-C1" onResult={checkout} />
            {busy && <p className="mt-3 text-xs text-charcoal/50">Memproses…</p>}
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          <div className={`${card} p-6`}>
            <StepTitle n={1} done={!!copyCode}>Scan QR Buku</StepTitle>
            <Scanner label="Pindai stiker QR buku yang dikembalikan" placeholder="Kode eksemplar / hash QR" onResult={setCopyCode} />
          </div>
          <div className={`${card} space-y-4 p-6`}>
            <StepTitle n={2}>Kondisi & Proses</StepTitle>
            <div className="rounded-xl bg-krem p-3 text-sm">
              Kode: <span className="break-all font-mono text-xs">{copyCode || '— belum dipindai —'}</span>
            </div>
            <select className={inputCls} value={kondisi} onChange={(e) => setKondisi(e.target.value)}>
              {KONDISI.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={lunas} onChange={(e) => setLunas(e.target.checked)} />
              <span>Denda keterlambatan (jika ada) <b>dilunasi langsung</b> di meja ini <span className="text-charcoal/50">({rupiah(1000)}/hari)</span></span>
            </label>
            <button disabled={!copyCode || busy} className={`${btnPill} w-full`} onClick={doReturn}>Proses Pengembalian</button>
            {copyCode && <button className={`${btnGhost} w-full`} onClick={() => setCopyCode('')}>Reset</button>}
          </div>
        </div>
      )}
    </div>
  )
}

const StepTitle = ({ n, done, children }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-aksen text-white' : 'bg-emas text-charcoal'}`}>{done ? '✓' : n}</span>
    <h2 className="font-serif text-xl text-aksen">{children}</h2>
  </div>
)
