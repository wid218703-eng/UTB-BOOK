import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { errMsg, tglPendek } from '../api'
import { useAuth } from '../auth.jsx'
import { Alert, Badge, BookCover, Spinner, Star, Stars, StockStatus, btnGhost, btnPill, inputCls } from '../ui.jsx'
import { confirmBox, fail, ok, warn } from '../alert.js'

export default function BookDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [book, setBook] = useState(null)
  const [reviews, setReviews] = useState([])
  const [rs, setRs] = useState(null)
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)
  const [rating, setRating] = useState(5)
  const [komentar, setKomentar] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [showAll, setShowAll] = useState(false)

  const load = useCallback(async () => {
    try {
      const [b, r] = await Promise.all([api.get(`/books/${id}`), api.get(`/books/${id}/reviews`)])
      setBook(b.data)
      setReviews(r.data)
      if (user?.role === 'mahasiswa') setRs((await api.get(`/books/${id}/review-status`)).data)
    } catch {
      setNotFound(true)
    }
  }, [id, user])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (book && window.location.hash === '#ulasan') setTimeout(() => document.getElementById('ulasan')?.scrollIntoView({ behavior: 'smooth' }), 150)
  }, [book])

  const act = async (fn, okText, okTitle = 'Berhasil') => {
    setBusy(true)
    setMsg(null)
    try {
      await fn()
      await ok(okTitle, okText)
      await load()
    } catch (e) {
      if (e.response?.status === 409) warn('Stok kosong', errMsg(e))
      else fail(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const doBooking = async () => {
    if (!(await confirmBox('Booking buku ini?', 'Buku ditahan 24 jam. Jika tidak diambil di meja sirkulasi, booking hangus dan dihitung ke batas 3x batal per hari.', 'Ya, booking'))) return
    act(() => api.post('/bookings', { book_id: book.id }), 'Ambil di meja sirkulasi dalam 24 jam. Tiket ada di Dasbor Saya.', 'Booking berhasil')
  }

  const sendReview = (e) => {
    e.preventDefault()
    act(async () => {
      await api.post(`/books/${id}/reviews`, { rating, komentar })
      setKomentar('')
    }, 'Terima kasih, ulasan Anda tersimpan.', 'Ulasan terkirim')
  }

  if (notFound) return <p className="py-20 text-center">Buku tidak ditemukan. <Link to="/" className="text-aksen underline">Kembali</Link></p>
  if (!book) return <Spinner />

  const tags = (book.hashtags || '').split(/\s+/).filter(Boolean)

  return (
    <div className="mx-auto max-w-5xl">
      <Link to="/" className="text-sm text-charcoal/60 hover:text-aksen">← Katalog</Link>

      <section className="mt-6 grid gap-10 md:grid-cols-[260px_1fr] md:items-end">
        <div className="relative mx-auto w-[220px] md:w-full">
          <BookCover book={book} />
          {book.is_koleksi_baru && (
            <span className="absolute -right-3 top-4 rounded-full bg-terakota px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow">Koleksi Baru</span>
          )}
        </div>
        <div className="pb-6">
          {book.category && <Badge color={book.category.warna_badge}>{book.category.nama_kategori}</Badge>}
          <h1 className="mt-3 font-serif text-[28px] font-semibold leading-tight text-aksen md:text-5xl">{book.judul}</h1>
          <p className="mt-2 text-sm font-semibold">{book.penulis}</p>
          <div className="mt-3 flex items-center gap-2 text-sm text-charcoal/60">
            <Stars value={book.rating_rata || 0} />
            {book.rating_rata ? (
              <button type="button" className="cursor-pointer underline-offset-2 hover:text-aksen hover:underline" onClick={() => document.getElementById('ulasan')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                {Number(book.rating_rata).toFixed(1)} ({book.jumlah_ulasan} ulasan)
              </button>
            ) : 'Belum ada ulasan'}
          </div>
          <div className="mt-2"><StockStatus book={book} /></div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {!user && <Link to="/masuk" className={btnPill}>Masuk untuk Booking</Link>}
            {user?.role === 'mahasiswa' && book.stok_tersedia > 0 && (
              <button disabled={busy} className={btnPill} onClick={doBooking}>
                Booking Buku
              </button>
            )}
            {user?.role === 'mahasiswa' && book.stok_tersedia === 0 && (
              <button disabled={busy} className={btnPill} onClick={() => act(() => api.post('/waitlists', { book_id: book.id }), 'Kami akan memberi tahu Anda saat buku tersedia.', 'Masuk Waiting List')}>
                Masuk Waiting List
              </button>
            )}
            {user?.role === 'mahasiswa' && <Link to="/dasbor" className={btnGhost}>Dasbor Saya</Link>}
            {user?.role === 'petugas' && <Link to="/staff/buku" className={btnGhost}>Kelola di Manajemen Buku</Link>}
          </div>
          <div className="mt-4"><Alert type={msg?.type}>{msg?.text}</Alert></div>
        </div>
      </section>

      <section className="mt-6 grid gap-10 rounded-2xl border border-garis bg-white p-8 md:grid-cols-[1fr_300px]">
        <div>
          <h2 className="font-serif text-xl text-aksen">Sinopsis</h2>
          <p className="mt-3 text-sm leading-[1.6] text-charcoal/80">{book.sinopsis}</p>

          <h2 id="ulasan" className="mt-10 scroll-mt-24 font-serif text-xl text-aksen">Ulasan Pembaca</h2>
          <div className="mt-4 space-y-5">
            {reviews.length === 0 && <p className="text-sm text-charcoal/50">Belum ada ulasan.</p>}
            {(showAll ? reviews : reviews.slice(0, 3)).map((r) => (
              <div key={r.id} className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-plum/15 text-sm font-semibold text-plum">{r.user?.nama?.[0]}</div>
                <div>
                  <div className="flex items-center gap-2 text-sm">
                    <b>{r.user?.nama}</b>
                    <Stars value={r.rating} className="h-3.5 w-3.5" />
                    <span className="text-xs text-charcoal/40">{tglPendek(r.created_at)}</span>
                  </div>
                  <p className="mt-1 text-sm italic leading-relaxed text-charcoal/80">{r.komentar}</p>
                </div>
              </div>
            ))}
            {reviews.length > 3 && (
              <button type="button" className={btnGhost} onClick={() => setShowAll(!showAll)}>
                {showAll ? 'Sembunyikan ulasan' : `Lihat Semua Ulasan (${reviews.length}) ▾`}
              </button>
            )}
          </div>

          {user?.role === 'mahasiswa' && rs?.boleh_mengulas && (
            <form onSubmit={sendReview} className="mt-8 space-y-3 rounded-xl bg-krem p-5">
              <h3 className="text-sm font-semibold">Tulis ulasan Anda</h3>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button type="button" key={i} onClick={() => setRating(i)} className="cursor-pointer" aria-label={`${i} bintang`}>
                    <Star filled={i <= rating} className="h-6 w-6" />
                  </button>
                ))}
              </div>
              <textarea required maxLength={1000} rows={3} value={komentar} onChange={(e) => setKomentar(e.target.value)} className={inputCls} placeholder="Bagikan pendapat Anda tentang buku ini…" />
              <button disabled={busy} className={btnPill}>Kirim Ulasan</button>
            </form>
          )}
          {user?.role === 'mahasiswa' && rs && !rs.boleh_mengulas && (
            <p className="mt-6 text-xs text-charcoal/50">
              {rs.sudah_mengulas ? 'Anda sudah mengulas buku ini.' : 'Ulasan dapat ditulis setelah Anda mengembalikan buku ini (dan denda, jika ada, lunas).'}
            </p>
          )}
        </div>

        <aside className="space-y-6 text-sm md:border-l md:border-garis md:pl-8">
          <Meta title="Ketersediaan Stok">{book.stok_tersedia} dari {book.total_eksemplar} eksemplar tersedia</Meta>
          <Meta title="Lokasi Rak">{book.kode_rak}</Meta>
          <Meta title="Kategori">{book.category?.nama_kategori}</Meta>
          <Meta title="Penerbit">{book.penerbit}</Meta>
          <Meta title="Tahun Terbit">{book.tahun_terbit}</Meta>
          <Meta title="ISBN">{book.isbn}</Meta>
          <Meta title="Hashtag">
            <div className="flex flex-wrap gap-1.5">
              {tags.map((t) => (
                <Link key={t} to={`/?q=${encodeURIComponent(t)}`} className="rounded-full bg-kobalt/10 px-2.5 py-0.5 text-xs font-medium text-kobalt hover:bg-kobalt/20">{t}</Link>
              ))}
            </div>
          </Meta>
        </aside>
      </section>
    </div>
  )
}

const Meta = ({ title, children }) => (
  <div>
    <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-charcoal/50">{title}</div>
    <div className="text-charcoal/90">{children}</div>
  </div>
)
