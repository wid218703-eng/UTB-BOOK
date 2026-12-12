import { Link, useNavigate } from 'react-router-dom'
import { assetUrl } from './api'

const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10',
  user: 'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z',
  scan: 'M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2M7 12h10',
  library: 'M4 4h4v16H4zM10 4h4v16h-4zM16 6l4 1-3 13-4-1z',
  print: 'M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z',
  coin: 'M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6',
  chart: 'M18 20V10M12 20V4M6 20v-6',
  login: 'M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9',
  search: 'M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z',
  clock: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
  alert: 'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  book: 'M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM20 17v4H6.5A2.5 2.5 0 014 18.5',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.5 5.1L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.5-6.9A2 2 0 0016.7 4H7.3a2 2 0 00-1.8 1.1z',
  download: 'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3',
}

export function Icon({ name, className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={PATHS[name]} />
    </svg>
  )
}

export function Star({ filled, className = 'w-4 h-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? '#F4B446' : 'none'} stroke="#F4B446" strokeWidth="1.5">
      <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />
    </svg>
  )
}

export function Stars({ value = 0, className }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} filled={i <= Math.round(value)} className={className} />
      ))}
    </span>
  )
}

const luminance = (hex) => {
  const h = (hex || '#1D5C54').replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255)
  return 0.299 * r + 0.587 * g + 0.114 * b
}

/** Sampul buku buatan (tanpa cover_url): warna dari `warna_punggung`. */
export function BookCover({ book, className = '' }) {
  if (book.cover_url) {
    return <img src={assetUrl(book.cover_url)} alt={book.judul} className={`aspect-[2/3] object-cover rounded-md shadow-[0_18px_40px_-12px_rgba(31,41,55,.45)] ${className}`} />
  }
  const c = book.warna_punggung || '#1D5C54'
  const light = luminance(c) > 0.6
  return (
    <div
      className={`relative aspect-[2/3] rounded-md overflow-hidden shadow-[0_18px_40px_-12px_rgba(31,41,55,.45)] ${light ? 'text-charcoal' : 'text-white'} ${className}`}
      style={{ background: `linear-gradient(135deg, ${c}, ${c}dd)` }}
    >
      <div className="absolute inset-y-0 left-0 w-3 bg-black/15" />
      <div className="absolute inset-0 pl-6 pr-4 py-4 flex flex-col justify-between">
        <span className="text-[10px] tracking-[.18em] uppercase opacity-80">{book.category?.nama_kategori || 'UTB-Book'}</span>
        <span className="font-serif font-semibold leading-tight text-[clamp(13px,1.6vw,20px)] line-clamp-5">{book.judul}</span>
        <span className="text-xs opacity-90 line-clamp-2">{book.penulis}</span>
      </div>
    </div>
  )
}

export function Badge({ children, color = '#1D5C54', solid = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${className}`}
      style={solid ? { background: color, color: '#fff' } : { background: `${color}1a`, color }}
    >
      {children}
    </span>
  )
}

export function StockStatus({ book }) {
  const ok = book.stok_tersedia > 0
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${ok ? 'text-aksen' : 'text-terakota'}`}>
      <span className={`w-2 h-2 rounded-full ${ok ? 'bg-aksen' : 'bg-terakota'}`} />
      {ok ? `Tersedia · ${book.stok_tersedia}/${book.total_eksemplar}` : 'Sedang dipinjam semua'}
    </span>
  )
}

export function Alert({ type = 'error', children }) {
  if (!children) return null
  const map = {
    error: 'bg-terakota/10 text-terakota border-terakota/30',
    ok: 'bg-aksen/10 text-aksen border-aksen/30',
    warn: 'bg-emas/20 text-[#8a5a00] border-emas/50',
  }
  return <div className={`rounded-xl border px-4 py-3 text-sm ${map[type]}`}>{children}</div>
}

export const btnPill = 'inline-flex items-center justify-center gap-2 rounded-full bg-aksen px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-aksen-gelap disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer'
export const btnGhost = 'inline-flex items-center justify-center gap-2 rounded-full border border-garis bg-white px-5 py-2 text-sm font-semibold text-charcoal transition hover:border-aksen hover:text-aksen disabled:opacity-50 cursor-pointer'
export const inputCls = 'w-full rounded-xl border border-garis bg-white px-4 py-2.5 text-sm outline-none transition focus:border-aksen focus:ring-2 focus:ring-aksen/15'
export const card = 'rounded-2xl border border-garis bg-white'

export function Spinner() {
  return <div className="py-16 text-center text-sm text-charcoal/50">Memuat…</div>
}

export function PageTitle({ children, sub, back = true }) {
  const nav = useNavigate()
  return (
    <div className="mb-6">
      {back && (
        <button onClick={() => (window.history.length > 1 ? nav(-1) : nav('/'))} className="no-print mb-3 cursor-pointer text-sm font-medium text-charcoal/60 transition hover:text-aksen">
          ← Kembali
        </button>
      )}
      <h1 className="font-serif text-4xl text-aksen">{children}</h1>
      {sub && <p className="mt-1 text-sm text-charcoal/60">{sub}</p>}
    </div>
  )
}

/** Link WhatsApp: 08xxx -> https://wa.me/628xxx */
export const waUrl = (no) => {
  let n = String(no || '').replace(/\D/g, '')
  if (n.startsWith('0')) n = '62' + n.slice(1)
  return n ? `https://wa.me/${n}` : null
}

export function WaLink({ no }) {
  const url = waUrl(no)
  if (!url) return <span className="text-xs text-charcoal/40">WA belum diisi</span>
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-medium text-aksen hover:underline">
      {no} <span className="rounded-full bg-aksen px-2 py-0.5 text-[10px] font-semibold text-white">Chat WA</span>
    </a>
  )
}

export const LinkPill = ({ to, children }) => (
  <Link to={to} className={btnPill}>
    {children}
  </Link>
)
