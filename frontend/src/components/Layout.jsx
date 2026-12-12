import { useState } from 'react'
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { Icon } from '../ui.jsx'

const navFor = (role) => {
  if (role === 'petugas')
    return [
      ['/', 'home', 'Katalog'],
      ['/staff', 'chart', 'Statistik'],
      ['/staff/sirkulasi', 'scan', 'Meja Sirkulasi'],
      ['/staff/buku', 'library', 'Manajemen Buku'],
      ['/staff/label', 'print', 'Cetak Label QR'],
      ['/staff/denda', 'coin', 'Denda & Pelunasan'],
      ['/staff/usulan', 'inbox', 'Usulan Buku'],
    ]
  if (role === 'mahasiswa')
    return [
      ['/', 'home', 'Katalog'],
      ['/dasbor', 'book', 'Pinjaman & Dasbor Saya'],
    ]
  return [
    ['/', 'home', 'Katalog'],
    ['/masuk', 'login', 'Masuk / Daftar'],
  ]
}

export default function Layout() {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const [q, setQ] = useState('')

  const submit = (e) => {
    e.preventDefault()
    nav(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/')
  }

  return (
    <div className="min-h-screen">
      <aside className="no-print fixed left-0 top-0 z-30 flex h-screen w-[68px] flex-col items-center border-r border-garis bg-white py-4">
        <Link to="/" title="UTB-Book" className="mb-6 flex h-10 w-10 items-center justify-center rounded-xl bg-aksen font-serif text-xl font-bold text-white">
          U
        </Link>
        <nav className="flex flex-1 flex-col gap-2">
          {navFor(user?.role).map(([to, icon, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/' || to === '/staff'}
              title={label}
              className={({ isActive }) =>
                `flex h-11 w-11 items-center justify-center rounded-xl transition ${isActive ? 'bg-aksen text-white' : 'text-charcoal/60 hover:bg-krem hover:text-aksen'}`
              }
            >
              <Icon name={icon} />
            </NavLink>
          ))}
        </nav>
        {user && (
          <button onClick={logout} title="Keluar" className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-charcoal/60 transition hover:bg-terakota/10 hover:text-terakota">
            <Icon name="logout" />
          </button>
        )}
      </aside>

      <div className="print-area pl-[68px]">
        <header className="no-print sticky top-0 z-20 flex items-center gap-4 border-b border-garis bg-krem/90 px-6 py-3 backdrop-blur">
          <form onSubmit={submit} className="relative flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-charcoal/40">
              <Icon name="search" className="h-4 w-4" />
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari judul, penulis, ISBN, atau #hashtag…"
              className="w-full rounded-full border border-garis bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-aksen"
            />
          </form>
          {user ? (
            <div className="flex items-center gap-3 text-sm">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-aksen/10 font-semibold text-aksen">{user.nama[0]}</div>
              <div className="hidden leading-tight sm:block">
                <div className="font-semibold">{user.nama}</div>
                <div className="text-xs capitalize text-charcoal/50">{user.role}</div>
              </div>
            </div>
          ) : (
            <Link to="/masuk" className="rounded-full bg-aksen px-5 py-2 text-sm font-semibold text-white hover:bg-aksen-gelap">
              Masuk
            </Link>
          )}
        </header>
        <main className="px-6 py-8 md:px-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
