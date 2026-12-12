import { useCallback, useEffect, useState } from 'react'
import api, { errMsg, rupiah, tgl } from '../../api'
import { Alert, Badge, PageTitle, Spinner, WaLink, btnPill, card } from '../../ui.jsx'
import { confirmBox, fail, ok } from '../../alert.js'

export default function Fines() {
  const [fines, setFines] = useState(null)
  const [members, setMembers] = useState([])
  const [msg, setMsg] = useState(null)

  const load = useCallback(async () => {
    const [f, m] = await Promise.all([api.get('/staff/fines'), api.get('/staff/members')])
    setFines(f.data)
    setMembers(m.data.filter((x) => x.is_blocked))
  }, [])

  useEffect(() => {
    load().catch((e) => setMsg({ type: 'error', text: errMsg(e) }))
  }, [load])

  const pay = async (f) => {
    const ganti = f.jenis_denda !== 'keterlambatan'
    const q = ganti ? `Konfirmasi buku pengganti untuk ${f.user.nama}?` : `Konfirmasi pelunasan ${rupiah(f.nominal)} dari ${f.user.nama}?`
    if (!(await confirmBox(ganti ? 'Konfirmasi buku pengganti?' : 'Konfirmasi pelunasan?', q, ganti ? 'Ya, buku diganti' : 'Ya, sudah lunas'))) return
    try {
      const { data } = await api.post(`/staff/fines/${f.id}/pay`)
      const t = `${data.message} ${data.member.is_blocked ? 'Akun masih terblokir (ada tanggungan lain).' : `Blokir ${data.member.nama} dibuka.`}`
      setMsg({ type: 'ok', text: t })
      ok('Berhasil', t)
      await load()
    } catch (e) {
      setMsg({ type: 'error', text: errMsg(e) })
      fail(errMsg(e))
    }
  }

  if (!fines) return msg ? <Alert>{msg.text}</Alert> : <Spinner />

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle sub="Konfirmasi pelunasan denda atau penggantian buku. Blokir otomatis dibuka bila semua tanggungan selesai.">Denda & Pelunasan</PageTitle>
      <div className="mb-4"><Alert type={msg?.type}>{msg?.text}</Alert></div>

      <div className={`${card} overflow-x-auto p-6`}>
        <h2 className="mb-4 font-serif text-xl text-aksen">Tanggungan Belum Lunas</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-charcoal/50">
            <tr><th className="pb-2">Mahasiswa</th><th>WhatsApp</th><th>Buku</th><th>Jenis</th><th>Nominal</th><th>Tanggal</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-garis">
            {fines.length === 0 && <tr><td colSpan={7} className="py-8 text-center text-charcoal/50">Tidak ada denda tertunggak 🎉</td></tr>}
            {fines.map((f) => (
              <tr key={f.id}>
                <td className="py-3">{f.user.nama}<div className="text-xs text-charcoal/50">{f.user.nim}</div></td>
                <td><WaLink no={f.user.no_wa} /></td>
                <td>{f.loan?.book_copy?.book?.judul}</td>
                <td><Badge color={f.jenis_denda === 'keterlambatan' ? '#F4B446' : '#D94E34'}>{f.jenis_denda === 'keterlambatan' ? `Telat ${f.jumlah_hari_telat} hari` : f.jenis_denda.replace('_', ' ')}</Badge></td>
                <td className="font-semibold">{f.jenis_denda === 'keterlambatan' ? rupiah(f.nominal) : 'Ganti buku'}</td>
                <td className="text-xs">{tgl(f.created_at)}</td>
                <td className="text-right"><button className={btnPill} onClick={() => pay(f)}>{f.jenis_denda === 'keterlambatan' ? 'Konfirmasi Lunas' : 'Buku Diganti'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={`${card} mt-6 p-6`}>
        <h2 className="mb-3 font-serif text-xl text-aksen">Akun Terblokir</h2>
        {members.length === 0 ? <p className="text-sm text-charcoal/50">Tidak ada akun terblokir.</p> : (
          <ul className="divide-y divide-garis text-sm">
            {members.map((m) => (
              <li key={m.id} className="py-3"><b>{m.nama}</b> <span className="text-charcoal/50">({m.nim})</span> <WaLink no={m.no_wa} /><div className="text-xs text-terakota">{m.blocked_reason}</div></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
