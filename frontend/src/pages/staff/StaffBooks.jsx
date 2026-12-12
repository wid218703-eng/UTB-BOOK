import { useCallback, useEffect, useState } from 'react'
import api, { assetUrl, errMsg } from '../../api'
import { Alert, Badge, PageTitle, Spinner, btnGhost, btnPill, card, inputCls } from '../../ui.jsx'
import { askNumber, confirmBox, fail, ok } from '../../alert.js'

const EMPTY = { category_id: '', isbn: '', judul: '', penulis: '', penerbit: '', tahun_terbit: new Date().getFullYear(), kode_rak: '', hashtags: '', sinopsis: '', warna_punggung: '#1D5C54', jumlah_eksemplar: 2 }

export default function StaffBooks() {
  const [books, setBooks] = useState(null)
  const [cats, setCats] = useState([])
  const [q, setQ] = useState('')
  const [form, setForm] = useState(null) // null = tertutup
  const [editId, setEditId] = useState(null)
  const [copies, setCopies] = useState({})
  const [msg, setMsg] = useState(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')

  const load = useCallback(async () => {
    const [b, c] = await Promise.all([api.get('/books', { params: { q: q || undefined, per_page: 100 } }), api.get('/categories')])
    setBooks(b.data.data)
    setCats(c.data)
  }, [q])

  useEffect(() => {
    load().catch((e) => setMsg({ type: 'error', text: errMsg(e) }))
  }, [load])

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const pickFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const closeForm = () => {
    setForm(null)
    setEditId(null)
    setFile(null)
    setPreview('')
  }

  const save = async (e) => {
    e.preventDefault()
    setMsg(null)
    if (!(await confirmBox(editId ? 'Simpan perubahan buku?' : 'Tambah buku baru?', '', 'Ya, simpan'))) return
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== undefined && !(editId && k === 'jumlah_eksemplar')) fd.append(k, v)
      })
      if (file) fd.append('cover_image', file)
      await api.post(editId ? `/staff/books/${editId}` : '/staff/books', fd)
      const t = editId ? 'Buku diperbarui.' : 'Buku ditambahkan beserta eksemplar & QR.'
      setMsg({ type: 'ok', text: t })
      ok('Berhasil', t)
      closeForm()
      await load()
    } catch (e2) {
      setMsg({ type: 'error', text: errMsg(e2) })
      fail(errMsg(e2), 'Gagal menyimpan buku')
    }
  }

  const edit = (b) => {
    setEditId(b.id)
    setFile(null)
    setPreview(b.cover_url ? assetUrl(b.cover_url) : '')
    setForm({ category_id: b.category_id, isbn: b.isbn, judul: b.judul, penulis: b.penulis, penerbit: b.penerbit, tahun_terbit: b.tahun_terbit, kode_rak: b.kode_rak, hashtags: b.hashtags || '', sinopsis: b.sinopsis, warna_punggung: b.warna_punggung || '#1D5C54' })
  }

  const showCopies = async (id) => {
    if (copies[id]) return setCopies({ ...copies, [id]: null })
    const { data } = await api.get('/staff/copies/labels', { params: { book_id: id } })
    setCopies({ ...copies, [id]: data })
  }

  const addCopies = async (id) => {
    const jumlah = await askNumber('Tambah berapa eksemplar?', 1)
    if (!jumlah) return
    try {
      await api.post(`/staff/books/${id}/copies`, { jumlah })
      const t = `${jumlah} eksemplar ditambahkan. Jangan lupa cetak label QR-nya.`
      setMsg({ type: 'ok', text: t })
      ok('Eksemplar ditambahkan', t)
      setCopies({ ...copies, [id]: null })
      await load()
    } catch (e) {
      setMsg({ type: 'error', text: errMsg(e) })
      fail(errMsg(e))
    }
  }

  const statusColor = { tersedia: '#1D5C54', dibooking: '#F4B446', dipinjam: '#1E56A0', rusak_berat: '#D94E34', hilang: '#9E4770' }

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle sub="Tambah/ubah buku dan kelola eksemplar fisik beserta QR-nya.">Manajemen Buku & Eksemplar</PageTitle>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <input className={`${inputCls} max-w-sm`} placeholder="Cari buku…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className={btnPill} onClick={() => { setEditId(null); setFile(null); setPreview(''); setForm({ ...EMPTY, category_id: cats[0]?.id || '' }) }}>+ Tambah Buku</button>
      </div>
      <div className="mb-4"><Alert type={msg?.type}>{msg?.text}</Alert></div>

      {form && (
        <form onSubmit={save} className={`${card} mb-6 grid gap-3 p-6 md:grid-cols-2`}>
          <h2 className="font-serif text-xl text-aksen md:col-span-2">{editId ? 'Ubah Buku' : 'Buku Baru'}</h2>
          <input required className={inputCls} placeholder="Judul" value={form.judul} onChange={set('judul')} />
          <input required className={inputCls} placeholder="Penulis" value={form.penulis} onChange={set('penulis')} />
          <input required className={inputCls} placeholder="Penerbit" value={form.penerbit} onChange={set('penerbit')} />
          <input required className={inputCls} placeholder="ISBN" value={form.isbn} onChange={set('isbn')} />
          <select required className={inputCls} value={form.category_id} onChange={set('category_id')}>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.nama_kategori}</option>)}
          </select>
          <input required type="number" className={inputCls} placeholder="Tahun terbit" value={form.tahun_terbit} onChange={set('tahun_terbit')} />
          <input required className={inputCls} placeholder="Kode rak (RAK-RPL-01)" value={form.kode_rak} onChange={set('kode_rak')} />
          <input className={inputCls} placeholder="#Hashtag #Dipisah #Spasi" value={form.hashtags} onChange={set('hashtags')} />
          <label className="flex items-center gap-3 text-sm">Warna punggung <input type="color" value={form.warna_punggung} onChange={set('warna_punggung')} className="h-9 w-14 cursor-pointer rounded border border-garis" /></label>
          {!editId && <input type="number" min="1" max="20" className={inputCls} placeholder="Jumlah eksemplar" value={form.jumlah_eksemplar} onChange={set('jumlah_eksemplar')} />}
          <div className="flex items-center gap-4 md:col-span-2">
            <div className="flex h-28 w-20 shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed border-garis bg-krem text-[10px] text-charcoal/40">
              {preview ? <img src={preview} alt="Pratinjau cover" className="h-full w-full object-cover" /> : 'Pratinjau'}
            </div>
            <label className="text-sm">
              <span className="mb-1 block font-semibold">Foto cover buku <span className="font-normal text-charcoal/50">(jpeg/png/webp, maks. 2 MB)</span></span>
              <input type="file" accept="image/*" onChange={pickFile} className="text-xs" />
            </label>
          </div>
          <textarea required rows={3} className={`${inputCls} md:col-span-2`} placeholder="Sinopsis" value={form.sinopsis} onChange={set('sinopsis')} />
          <div className="flex gap-2 md:col-span-2">
            <button className={btnPill}>Simpan</button>
            <button type="button" className={btnGhost} onClick={closeForm}>Batal</button>
          </div>
        </form>
      )}

      {!books ? <Spinner /> : (
        <div className={`${card} divide-y divide-garis`}>
          {books.map((b) => (
            <div key={b.id} className="p-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="h-14 w-10 overflow-hidden rounded-sm" style={{ background: b.warna_punggung }}>{b.cover_url && <img src={assetUrl(b.cover_url)} alt="" className="h-full w-full object-cover" />}</div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{b.judul}</div>
                  <div className="text-xs text-charcoal/60">{b.penulis} · {b.kode_rak} · ISBN {b.isbn}</div>
                  <div className="mt-1 flex gap-2">
                    {b.category && <Badge color={b.category.warna_badge}>{b.category.nama_kategori}</Badge>}
                    <Badge color="#1D5C54">{b.stok_tersedia}/{b.total_eksemplar} tersedia</Badge>
                    {b.is_koleksi_baru && <Badge color="#D94E34">Koleksi Baru</Badge>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className={btnGhost} onClick={() => showCopies(b.id)}>Eksemplar</button>
                  <button className={btnGhost} onClick={() => addCopies(b.id)}>+ Eksemplar</button>
                  <button className={btnGhost} onClick={() => edit(b)}>Ubah</button>
                </div>
              </div>
              {copies[b.id] && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {copies[b.id].map((c) => (
                    <div key={c.id} className="flex items-center justify-between rounded-xl bg-krem px-4 py-2 text-xs">
                      <span className="font-mono">{c.kode_eksemplar}</span>
                      <Badge color={statusColor[c.status]}>{c.status.replace('_', ' ')}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
