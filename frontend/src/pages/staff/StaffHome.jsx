import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { errMsg, rupiah, tgl } from '../../api'
import { Alert, Badge, PageTitle, Spinner, WaLink, card } from '../../ui.jsx'

export default function StaffHome() {
  const [s, setS] = useState(null)
  const [loans, setLoans] = useState([])
  const [err, setErr] = useState('')

  useEffect(() => {
    Promise.all([api.get('/staff/stats'), api.get('/staff/loans', { params: { status: 'aktif' } })])
      .then(([a, b]) => (setS(a.data), setLoans(b.data)))
      .catch((e) => setErr(errMsg(e)))
  }, [])

  if (err) return <Alert>{err}</Alert>
  if (!s) return <Spinner />

  const stats = [
    ['Pinjaman Aktif', s.pinjaman_aktif, '#1D5C54'],
    ['Terlambat', s.terlambat, '#D94E34'],
    ['Booking Aktif', s.booking_aktif, '#1E56A0'],
    ['Denda Belum Lunas', `${s.denda_belum_lunas} · ${rupiah(s.total_denda)}`, '#F4B446'],
    ['Mahasiswa Terblokir', s.mahasiswa_terblokir, '#9E4770'],
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle sub="Ringkasan aktivitas sirkulasi perpustakaan.">Dasbor Petugas</PageTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(([t, v, c]) => (
          <div key={t} className={`${card} border-t-4 p-5`} style={{ borderTopColor: c }}>
            <div className="text-xs font-semibold uppercase tracking-wider text-charcoal/50">{t}</div>
            <div className="mt-2 font-serif text-3xl" style={{ color: c }}>{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
        <Link to="/staff/sirkulasi" className="rounded-full bg-aksen px-5 py-2 text-white hover:bg-aksen-gelap">Buka Meja Sirkulasi</Link>
        <Link to="/staff/buku" className="rounded-full border border-garis bg-white px-5 py-2 hover:border-aksen">Manajemen Buku</Link>
        <Link to="/staff/label" className="rounded-full border border-garis bg-white px-5 py-2 hover:border-aksen">Cetak Label QR</Link>
        <Link to="/staff/denda" className="rounded-full border border-garis bg-white px-5 py-2 hover:border-aksen">Denda & Pelunasan</Link>
        <Link to="/staff/usulan" className="rounded-full border border-garis bg-white px-5 py-2 hover:border-aksen">Usulan Buku</Link>
      </div>

      <div className={`${card} mt-8 overflow-x-auto p-6`}>
        <h2 className="mb-4 font-serif text-xl text-aksen">Pinjaman Aktif</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-charcoal/50">
            <tr><th className="pb-2">Peminjam</th><th>WhatsApp</th><th>Buku</th><th>Dipinjam</th><th>Jatuh Tempo</th><th>Status</th></tr>
          </thead>
          <tbody className="divide-y divide-garis">
            {loans.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-charcoal/50">Tidak ada pinjaman aktif.</td></tr>}
            {loans.map((l) => {
              const late = new Date(l.tanggal_jatuh_tempo) < new Date()
              return (
                <tr key={l.id}>
                  <td className="py-3">{l.user.nama}<div className="text-xs text-charcoal/50">{l.user.nim}</div></td>
                  <td><WaLink no={l.user.no_wa} /></td>
                  <td>{l.book_copy.book.judul}<div className="font-mono text-xs text-charcoal/50">{l.book_copy.kode_eksemplar}</div></td>
                  <td>{tgl(l.tanggal_pinjam)}</td>
                  <td>{tgl(l.tanggal_jatuh_tempo)}</td>
                  <td><Badge color={late ? '#D94E34' : '#1D5C54'}>{late ? 'Terlambat' : 'Dipinjam'}</Badge></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
