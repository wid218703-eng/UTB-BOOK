import { useCallback, useEffect, useState } from 'react'
import api, { errMsg, tgl } from '../../api'
import { Alert, Badge, PageTitle, Spinner, WaLink, btnGhost, card } from '../../ui.jsx'
import { confirmBox, fail, toastOk } from '../../alert.js'

const COLOR = { menunggu: '#F4B446', disetujui: '#1D5C54', ditolak: '#D94E34' }

export default function StaffRequests() {
  const [rows, setRows] = useState(null)
  const [filter, setFilter] = useState('')
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    setRows((await api.get('/staff/book-requests', { params: { status: filter || undefined } })).data)
  }, [filter])

  useEffect(() => {
    load().catch((e) => setErr(errMsg(e)))
  }, [load])

  const setStatus = async (r, status) => {
    const label = status === 'disetujui' ? 'Setujui' : status === 'ditolak' ? 'Tolak' : 'Kembalikan ke menunggu'
    if (!(await confirmBox(`${label} usulan ini?`, `"${r.judul_buku}" oleh ${r.user.nama}`, `Ya, ${label.toLowerCase()}`))) return
    try {
      await api.patch(`/staff/book-requests/${r.id}`, { status })
      toastOk(`Status diubah: ${status}`)
      await load()
    } catch (e) {
      fail(errMsg(e))
    }
  }

  if (err) return <Alert>{err}</Alert>
  if (!rows) return <Spinner />

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle sub="Rekomendasi buku dari mahasiswa. Hubungi lewat WhatsApp bila perlu.">Usulan Buku</PageTitle>
      <div className="mb-5 flex gap-2">
        {[['', 'Semua'], ['menunggu', 'Menunggu'], ['disetujui', 'Disetujui'], ['ditolak', 'Ditolak']].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition ${filter === k ? 'bg-aksen text-white' : 'border border-garis bg-white hover:border-aksen'}`}>{l}</button>
        ))}
      </div>

      <div className={`${card} overflow-x-auto p-6`}>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-charcoal/50">
            <tr><th className="pb-2">Buku</th><th>Mahasiswa</th><th>WhatsApp</th><th>Diajukan</th><th>Status</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-garis">
            {rows.length === 0 && <tr><td colSpan={6} className="py-8 text-center text-charcoal/50">Belum ada usulan.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="py-3 font-semibold">{r.judul_buku}<div className="text-xs font-normal text-charcoal/60">{r.penulis || '—'}</div></td>
                <td>{r.user.nama}<div className="text-xs text-charcoal/50">{r.user.nim}</div></td>
                <td><WaLink no={r.user.no_wa} /></td>
                <td className="text-xs">{tgl(r.created_at)}</td>
                <td><Badge color={COLOR[r.status]}>{r.status}</Badge></td>
                <td className="space-x-2 whitespace-nowrap text-right">
                  {r.status !== 'disetujui' && <button className="cursor-pointer rounded-full bg-aksen px-4 py-1.5 text-xs font-semibold text-white hover:bg-aksen-gelap" onClick={() => setStatus(r, 'disetujui')}>Setujui</button>}
                  {r.status !== 'ditolak' && <button className={btnGhost} onClick={() => setStatus(r, 'ditolak')}>Tolak</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
