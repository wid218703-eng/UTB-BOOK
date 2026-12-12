import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api'
import ShelfIllustration from '../components/ShelfIllustration.jsx'
import { Badge, BookCover, Icon, Spinner, Stars, StockStatus, btnGhost } from '../ui.jsx'

export default function Catalog() {
  const [sp, setSp] = useSearchParams()
  const q = sp.get('q') || ''
  const [text, setText] = useState(q)
  const [cats, setCats] = useState([])
  const [category, setCategory] = useState('')
  const [baru, setBaru] = useState(false)
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => setText(q), [q])
  useEffect(() => {
    api.get('/categories').then((r) => setCats(r.data)).catch(() => {})
  }, [])
  useEffect(() => setPage(1), [q, category, baru])

  useEffect(() => {
    let off = false
    setLoading(true)
    api
      .get('/books', { params: { q: q || undefined, category: category || undefined, baru: baru ? 1 : undefined, page, per_page: 12 } })
      .then((r) => !off && (setRes(r.data), setError('')))
      .catch(() => !off && setError('Gagal memuat katalog. Pastikan backend (php artisan serve) berjalan.'))
      .finally(() => !off && setLoading(false))
    return () => {
      off = true
    }
  }, [q, category, baru, page])

  const submit = (e) => {
    e.preventDefault()
    setSp(text.trim() ? { q: text.trim() } : {})
  }

  return (
    <div className="mx-auto max-w-6xl">
      {/* Hero */}
      <section className="grid gap-8 md:grid-cols-[1.3fr_1fr] md:items-start">
        <h1 className="font-serif text-[clamp(48px,7vw,84px)] font-medium leading-[.95] text-aksen">
          UTB-Book
          <span className="mt-2 block text-[.5em] italic">Perpustakaan Kampus</span>
        </h1>
        <div className="md:pt-3">
          <p className="mb-4 text-sm leading-relaxed text-charcoal/70">
            Sistem informasi perpustakaan Universitas Teknologi Bandung. Cari koleksi, booking buku selama 24 jam, dan pinjam di meja sirkulasi
            cukup dengan memindai kartu anggota digital Anda.
          </p>
          <form onSubmit={submit} className="flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Judul, penulis, ISBN, #hashtag…"
              className="w-full rounded-full border border-garis bg-white px-5 py-2.5 text-sm outline-none focus:border-aksen"
            />
            <button className="cursor-pointer rounded-full bg-aksen px-5 text-white hover:bg-aksen-gelap" aria-label="Cari">
              <Icon name="search" className="h-4 w-4" />
            </button>
          </form>
        </div>
      </section>

      <div className="mt-6 overflow-hidden">
        <ShelfIllustration />
      </div>

      {/* Filter */}
      <section id="katalog" className="mt-10 scroll-mt-24">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCategory('')}
            className={`cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition ${!category ? 'border-aksen bg-aksen text-white' : 'border-garis bg-white hover:border-aksen'}`}
          >
            Semua
          </button>
          {cats.map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(category === c.slug ? '' : c.slug)}
              className="cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium transition"
              style={category === c.slug ? { background: c.warna_badge, color: '#fff', borderColor: c.warna_badge } : { background: '#fff', borderColor: '#E5E0D5' }}
            >
              {c.nama_kategori}
            </button>
          ))}
          <label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={baru} onChange={(e) => setBaru(e.target.checked)} className="peer sr-only" />
            <span className="relative h-6 w-11 rounded-full bg-garis transition peer-checked:bg-terakota after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
            Koleksi Baru
          </label>
        </div>

        {q && (
          <p className="mb-4 text-sm text-charcoal/60">
            Hasil untuk <b>“{q}”</b> ·{' '}
            <button className="cursor-pointer text-aksen underline" onClick={() => setSp({})}>
              hapus
            </button>
          </p>
        )}

        {error && <p className="rounded-xl bg-terakota/10 p-4 text-sm text-terakota">{error}</p>}
        {loading && !res ? (
          <Spinner />
        ) : res && res.data.length === 0 ? (
          <p className="py-16 text-center text-charcoal/50">Tidak ada buku yang cocok.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {res?.data.map((b) => (
              <Link key={b.id} to={`/buku/${b.id}`} className="group block">
                <div className="relative transition duration-300 group-hover:-translate-y-1.5">
                  <BookCover book={b} />
                  {b.is_koleksi_baru && (
                    <span className="absolute right-2 top-2 rounded-full bg-terakota px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow">Koleksi Baru</span>
                  )}
                </div>
                <div className="mt-3 space-y-1">
                  {b.category && <Badge color={b.category.warna_badge}>{b.category.nama_kategori}</Badge>}
                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-aksen">{b.judul}</h3>
                  <p className="text-xs text-charcoal/60">{b.penulis}</p>
                  <div className="flex items-center gap-1.5 text-xs text-charcoal/60">
                    <Stars value={b.rating_rata || 0} className="h-3.5 w-3.5" />
                    <span>{b.rating_rata ? Number(b.rating_rata).toFixed(1) : 'Belum ada ulasan'}</span>
                  </div>
                  <StockStatus book={b} />
                </div>
              </Link>
            ))}
          </div>
        )}

        {res && res.last_page > 1 && (
          <div className="mt-10 flex items-center justify-center gap-3 text-sm">
            <button className={btnGhost} disabled={page <= 1} onClick={() => setPage(page - 1)}>
              ← Sebelumnya
            </button>
            <span>
              {res.current_page} / {res.last_page}
            </span>
            <button className={btnGhost} disabled={page >= res.last_page} onClick={() => setPage(page + 1)}>
              Berikutnya →
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
