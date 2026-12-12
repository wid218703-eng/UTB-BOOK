import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeCanvas, QRCodeSVG } from 'qrcode.react'
import api, { errMsg, rupiah, tgl, tglPendek } from '../api'
import { useAuth } from '../auth.jsx'
import { confirmBox, fail, ok, toastOk } from '../alert.js'
import { Alert, Badge, Icon, PageTitle, Spinner, btnGhost, btnPill, card, inputCls } from '../ui.jsx'

function Countdown({ to }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const ms = new Date(to) - now
  if (ms <= 0) return <span className="font-semibold text-terakota">Waktu habis</span>
  const p = (n) => String(n).padStart(2, '0')
  const s = Math.floor(ms / 1000)
  return (
    <span className="font-mono font-semibold tabular-nums text-aksen">
      {p(Math.floor(s / 3600))}:{p(Math.floor((s % 3600) / 60))}:{p(s % 60)}
    </span>
  )
}

const REQ_COLOR = { menunggu: '#F4B446', disetujui: '#1D5C54', ditolak: '#D94E34' }

export default function StudentDashboard() {
  const { refresh } = useAuth()
  const [d, setD] = useState(null)
  const [wl, setWl] = useState([])
  const [fines, setFines] = useState([])
  const [loans, setLoans] = useState([])
  const [reqs, setReqs] = useState([])
  const [tab, setTab] = useState('booking')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [rf, setRf] = useState({ judul_buku: '', penulis: '' })
  const qrRef = useRef(null)

  const load = useCallback(async () => {
    const [a, b, c, l, r] = await Promise.all([api.get('/me/dashboard'), api.get('/waitlists'), api.get('/fines'), api.get('/loans'), api.get('/book-requests/my')])
    setD(a.data)
    setWl(b.data.filter((w) => ['menunggu', 'dinotifikasi'].includes(w.status)))
    setFines(c.data)
    setLoans(l.data)
    setReqs(r.data)
  }, [])

  useEffect(() => {
    load().catch((e) => setErr(errMsg(e)))
  }, [load])

  const act = async (fn, okTitle, okText) => {
    setBusy(true)
    try {
      await fn()
      if (okText) await ok(okTitle, okText)
      else toastOk(okTitle)
      await load()
      refresh()
    } catch (e) {
      fail(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const submitReq = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await api.post('/book-requests', rf)
      await ok('Pengajuan terkirim', 'Petugas perpustakaan akan meninjau rekomendasi buku Anda.')
      setRf({ judul_buku: '', penulis: '' })
      await load()
    } catch (e2) {
      fail(errMsg(e2), 'Pengajuan gagal')
    } finally {
      setBusy(false)
    }
  }

  // Unduh kartu QR sebagai PNG (disusun di canvas: QR + nama + NIM)
  const downloadQr = () => {
    const qr = qrRef.current?.querySelector('canvas')
    if (!qr) return
    const W = 640
    const H = 800
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')
    g.fillStyle = '#1D5C54'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#fff'
    g.fillRect(60, 150, W - 120, W - 120)
    g.drawImage(qr, 80, 170, W - 160, W - 160)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.font = '700 44px Georgia, serif'
    g.fillText('UTB-Book', W / 2, 85)
    g.font = '16px sans-serif'
    g.globalAlpha = 0.75
    g.fillText('KARTU ANGGOTA DIGITAL', W / 2, 115)
    g.globalAlpha = 1
    g.font = '600 30px sans-serif'
    g.fillText(d.user.nama, W / 2, W + 90)
    g.font = '22px sans-serif'
    g.fillText(`NIM ${d.user.nim}`, W / 2, W + 130)
    g.font = '16px monospace'
    g.globalAlpha = 0.75
    g.fillText(d.user.qr_member_code, W / 2, W + 165)
    const a = document.createElement('a')
    a.href = c.toDataURL('image/png')
    a.download = `kartu-qr-utb-book-${d.user.nim}.png`
    a.click()
    toastOk('Kartu QR diunduh')
  }

  if (!d) return err ? <Alert>{err}</Alert> : <Spinner />
  const u = d.user
  const belumDiulas = loans.filter((l) => l.boleh_ulas)
  const riwayat = loans.filter((l) => l.tanggal_kembali)
  const counts = { booking: d.booking_aktif.length, pinjam: d.pinjaman_aktif.length, riwayat: belumDiulas.length, wait: wl.length, denda: d.denda_belum_lunas.length }
  const TABS = [
    ['booking', 'Booking Aktif'],
    ['pinjam', 'Pinjaman Aktif'],
    ['riwayat', 'Riwayat Pengembalian'],
    ['wait', 'Waiting List'],
    ['denda', 'Denda'],
    ['rekom', 'Ajukan Rekomendasi Buku'],
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle sub="Pantau kuota, booking, pinjaman, dan denda Anda.">Dasbor Saya</PageTitle>

      {u.is_blocked && (
        <div className="mb-6"><Alert type="error"><b>Akun terblokir.</b> {u.blocked_reason} Datang ke meja petugas untuk menyelesaikannya.</Alert></div>
      )}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-2xl bg-aksen p-6 text-white shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[.2em] opacity-70">Kartu Anggota Digital</div>
                <div className="mt-1 font-serif text-2xl">UTB-Book</div>
              </div>
              <Badge color="#F4B446" solid className="!text-charcoal">{u.is_blocked ? 'TERBLOKIR' : 'AKTIF'}</Badge>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <div className="rounded-xl bg-white p-2.5">
                <QRCodeSVG value={u.qr_member_code} size={112} fgColor="#14453F" />
              </div>
              <div className="min-w-0 text-sm">
                <div className="truncate text-base font-semibold">{u.nama}</div>
                <div className="opacity-80">NIM {u.nim}</div>
                <div className="mt-2 break-all font-mono text-[11px] opacity-70">{u.qr_member_code}</div>
              </div>
            </div>
            <div ref={qrRef} className="hidden"><QRCodeCanvas value={u.qr_member_code} size={600} marginSize={1} fgColor="#14453F" /></div>
            <button onClick={downloadQr} className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-aksen transition hover:bg-krem">
              <Icon name="download" className="h-4 w-4" /> Unduh Kartu QR (PNG)
            </button>
            <p className="mt-3 text-[11px] opacity-70">Simpan di galeri HP agar bisa ditunjukkan ke petugas tanpa login.</p>
          </div>

          <div className={`${card} p-5`}>
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">Kuota Pinjam</span>
              <span>{d.kuota.terpakai} / {d.kuota.maksimal}</span>
            </div>
            <div className="mt-3 flex gap-2">
              {Array.from({ length: d.kuota.maksimal }).map((_, i) => (
                <div key={i} className={`h-3 flex-1 rounded-full ${i < d.kuota.terpakai ? 'bg-aksen' : 'bg-garis'}`} />
              ))}
            </div>
            <p className="mt-3 text-xs text-charcoal/60">Pinjaman + booking aktif maksimal {d.kuota.maksimal} buku.</p>
            <div className="mt-3 flex items-center justify-between border-t border-garis pt-3 text-xs text-charcoal/60">
              <span>Batal/hangus booking hari ini</span>
              <b className={d.batal_hari_ini >= d.batas_batal ? 'text-terakota' : ''}>{d.batal_hari_ini} / {d.batas_batal}</b>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-charcoal/60">
              <span>Denda belum lunas</span>
              <b className={d.total_denda > 0 ? 'text-terakota' : ''}>{rupiah(d.total_denda)}</b>
            </div>
          </div>
        </div>

        <div className={`${card} p-6`}>
          <div className="mb-5 flex flex-wrap gap-2 border-b border-garis pb-4">
            {TABS.map(([k, label]) => (
              <button key={k} onClick={() => setTab(k)} className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === k ? 'bg-aksen text-white' : 'bg-krem hover:text-aksen'}`}>
                {label}
                {counts[k] > 0 && <span className={`ml-2 rounded-full px-1.5 text-xs ${tab === k ? 'bg-white/25' : 'bg-aksen/10 text-aksen'}`}>{counts[k]}</span>}
              </button>
            ))}
          </div>

          {tab === 'booking' && (
            <List empty="Tidak ada booking aktif." items={d.booking_aktif}>
              {(b) => (
                <Row key={b.id} book={b.book_copy.book} sub={`Kode eksemplar ${b.book_copy.kode_eksemplar ?? ''}`.trim()}
                  right={
                    <div className="text-right text-xs">
                      <div className="flex items-center justify-end gap-1 text-charcoal/60"><Icon name="clock" className="h-3.5 w-3.5" /> Sisa waktu ambil</div>
                      <div className="mb-2 text-lg"><Countdown to={b.batas_ambil} /></div>
                      <button disabled={busy} className={btnGhost} onClick={async () => (await confirmBox('Batalkan booking?', 'Pembatalan dihitung ke batas 3x batal/hangus per hari.', 'Ya, batalkan')) && act(() => api.post(`/bookings/${b.id}/cancel`), 'Booking dibatalkan')}>Batalkan</button>
                    </div>
                  }
                />
              )}
            </List>
          )}

          {tab === 'pinjam' && (
            <List empty="Tidak ada pinjaman aktif." items={d.pinjaman_aktif}>
              {(l) => {
                const late = new Date(l.tanggal_jatuh_tempo) < new Date()
                return (
                  <Row key={l.id} book={l.book_copy.book}
                    sub={<>Jatuh tempo <b className={late ? 'text-terakota' : ''}>{tgl(l.tanggal_jatuh_tempo)}</b> {late && <Badge color="#D94E34">Terlambat</Badge>} {l.sudah_diperpanjang && <Badge color="#1E56A0">Sudah diperpanjang</Badge>}</>}
                    right={
                      <button disabled={busy || late || l.sudah_diperpanjang} className={btnPill} onClick={async () => (await confirmBox('Perpanjang pinjaman?', 'Masa pinjam bertambah 7 hari (maksimal 1x).', 'Ya, perpanjang')) && act(() => api.post(`/loans/${l.id}/extend`), 'Perpanjangan berhasil', 'Masa pinjam bertambah 7 hari.')}>
                        Perpanjang +7 hari
                      </button>
                    }
                  />
                )
              }}
            </List>
          )}

          {tab === 'riwayat' && (
            <List empty="Belum ada buku yang dikembalikan." items={riwayat}>
              {(l) => (
                <Row key={l.id} book={l.book_copy.book}
                  sub={<>Dikembalikan {tgl(l.tanggal_kembali)} · kondisi {l.kondisi_kembali?.replace('_', ' ')} {l.boleh_ulas && <Badge color="#D94E34">Belum diulas</Badge>} {l.sudah_diulas && <Badge color="#1D5C54">Sudah diulas</Badge>}</>}
                  right={l.boleh_ulas ? <Link to={`/buku/${l.book_copy.book.id}#ulasan`} className={btnPill}>Tulis Ulasan</Link> : null}
                />
              )}
            </List>
          )}

          {tab === 'wait' && (
            <List empty="Anda tidak sedang dalam antrean." items={wl}>
              {(w) => (
                <Row key={w.id} book={w.book}
                  sub={w.status === 'dinotifikasi' ? <span className="font-semibold text-aksen">Buku sudah tersedia! Segera booking.</span> : 'Menunggu buku tersedia'}
                  right={
                    <div className="flex gap-2">
                      {w.status === 'dinotifikasi' && <Link to={`/buku/${w.book_id}`} className={btnPill}>Booking</Link>}
                      <button disabled={busy} className={btnGhost} onClick={async () => (await confirmBox('Keluar dari antrean?', '', 'Ya, keluar')) && act(() => api.delete(`/waitlists/${w.id}`), 'Keluar dari antrean')}>Keluar</button>
                    </div>
                  }
                />
              )}
            </List>
          )}

          {tab === 'denda' && (
            <List empty="Tidak ada denda." items={fines}>
              {(f) => (
                <Row key={f.id} book={f.loan?.book_copy?.book}
                  sub={f.jenis_denda === 'keterlambatan' ? `Terlambat ${f.jumlah_hari_telat} hari × Rp1.000` : `Buku ${f.jenis_denda.replace('_', ' ')} — wajib diganti, konfirmasi di meja petugas`}
                  right={
                    <div className="text-right">
                      {f.jenis_denda === 'keterlambatan' && <div className="font-semibold">{rupiah(f.nominal)}</div>}
                      <Badge color={f.status_bayar === 'lunas' ? '#1D5C54' : '#D94E34'}>{f.status_bayar === 'lunas' ? `Lunas ${tglPendek(f.tanggal_lunas)}` : 'Belum lunas'}</Badge>
                    </div>
                  }
                />
              )}
            </List>
          )}

          {tab === 'rekom' && (
            <div>
              <form onSubmit={submitReq} className="mb-6 grid gap-3 rounded-xl bg-krem p-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
                <div>
                  <label className="mb-1 block text-xs font-semibold">Judul Buku <span className="text-red-600">*</span></label>
                  <input required maxLength={200} className={inputCls} value={rf.judul_buku} onChange={(e) => setRf({ ...rf, judul_buku: e.target.value })} placeholder="Judul buku yang diinginkan" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">Nama Penulis <span className="font-normal text-charcoal/50">(opsional)</span></label>
                  <input maxLength={150} className={inputCls} value={rf.penulis} onChange={(e) => setRf({ ...rf, penulis: e.target.value })} placeholder="Penulis" />
                </div>
                <button disabled={busy} className={btnPill}>Ajukan</button>
              </form>
              <h3 className="mb-2 text-sm font-semibold">Riwayat Pengajuan Saya</h3>
              {reqs.length === 0 ? <p className="py-6 text-center text-sm text-charcoal/50">Belum ada pengajuan.</p> : (
                <div className="divide-y divide-garis">
                  {reqs.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <div>
                        <div className="font-semibold">{r.judul_buku}</div>
                        <div className="text-xs text-charcoal/60">{r.penulis || 'Penulis tidak disebutkan'} · {tglPendek(r.created_at)}</div>
                      </div>
                      <Badge color={REQ_COLOR[r.status]}>{r.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const List = ({ items, empty, children }) =>
  items.length === 0 ? <p className="py-10 text-center text-sm text-charcoal/50">{empty}</p> : <div className="divide-y divide-garis">{items.map(children)}</div>

function Row({ book, sub, right }) {
  return (
    <div className="flex flex-wrap items-center gap-4 py-4">
      <div className="h-14 w-10 shrink-0 rounded-sm" style={{ background: book?.warna_punggung || '#1D5C54' }} />
      <div className="min-w-0 flex-1">
        {book?.id ? <Link to={`/buku/${book.id}`} className="line-clamp-2 font-semibold hover:text-aksen">{book.judul}</Link> : <span className="font-semibold">{book?.judul}</span>}
        <div className="mt-1 text-xs text-charcoal/60">{sub}</div>
      </div>
      {right}
    </div>
  )
}
