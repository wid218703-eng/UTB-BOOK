import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { errMsg } from '../api'
import { useAuth } from '../auth.jsx'
import { Alert, btnPill, inputCls } from '../ui.jsx'
import { fail, ok, toastOk } from '../alert.js'

const home = (u) => (u.role === 'petugas' ? '/staff' : '/dasbor')

function Shell({ title, sub, children, footer }) {
  return (
    <div className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-10 md:grid-cols-2">
      <div className="hidden md:block">
        <h1 className="font-serif text-7xl font-medium leading-[.95] text-aksen">UTB-<br />Book</h1>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-charcoal/70">Perpustakaan Universitas Teknologi Bandung. Masuk untuk booking buku, memantau pinjaman, dan menampilkan kartu anggota digital Anda.</p>
        <div className="mt-8 flex h-24 items-end gap-2">
          {['#9E4770', '#F4B446', '#D94E34', '#1E56A0', '#14453F'].map((c, i) => (
            <div key={c} style={{ background: c, height: 60 + ((i * 17) % 36), transform: `rotate(${(i - 2) * 2}deg)` }} className="w-8 rounded-sm" />
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-garis bg-white p-8 shadow-sm">
        <h2 className="font-serif text-3xl text-aksen">{title}</h2>
        <p className="mb-6 mt-1 text-sm text-charcoal/60">{sub}</p>
        {children}
        <p className="mt-6 text-center text-sm text-charcoal/60">{footer}</p>
      </div>
    </div>
  )
}

export function Login() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ login: '', password: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={home(user)} replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      const u = await login(f.login, f.password)
      toastOk(`Selamat datang, ${u.nama}!`)
      nav(home(u))
    } catch (e2) {
      setErr(errMsg(e2))
      fail(errMsg(e2), 'Login gagal')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Masuk" sub="Gunakan email kampus atau NIM." footer={<>Belum punya akun? <Link to="/daftar" className="font-semibold text-aksen">Daftar mandiri</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Alert>{err}</Alert>
        <input required className={inputCls} placeholder="Email (@utb.ac.id) atau NIM" value={f.login} onChange={(e) => setF({ ...f, login: e.target.value })} />
        <input required type="password" className={inputCls} placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <button disabled={busy} className={`${btnPill} w-full`}>{busy ? 'Memproses…' : 'Masuk'}</button>
      </form>
    </Shell>
  )
}

export function Register() {
  const { user, register } = useAuth()
  const nav = useNavigate()
  const [f, setF] = useState({ nim: '', nama: '', email: '', no_wa: '', password: '', password_confirmation: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={home(user)} replace />
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    if (!/^[^\s@]+@utb\.ac\.id$/i.test(f.email)) return fail('Email harus menggunakan email kampus (@utb.ac.id).', 'Email tidak valid')
    if (!/^(\+62|62|0)8[0-9]{8,12}$/.test(f.no_wa.replace(/[\s\-.()]/g, ''))) return fail('Nomor WhatsApp wajib diisi dengan format valid, contoh 081234567890.', 'Nomor WhatsApp tidak valid')
    setBusy(true)
    try {
      const u = await register(f)
      await ok('Pendaftaran berhasil', `Selamat datang, ${u.nama}! QR Anggota Anda sudah dibuat otomatis.`)
      nav(home(u))
    } catch (e2) {
      setErr(errMsg(e2))
      fail(errMsg(e2), 'Pendaftaran gagal')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell title="Daftar Mandiri" sub="Khusus mahasiswa UTB. QR Anggota dibuat otomatis dari NIM." footer={<>Sudah punya akun? <Link to="/masuk" className="font-semibold text-aksen">Masuk</Link></>}>
      <form onSubmit={submit} className="space-y-3">
        <Alert>{err}</Alert>
        <input required className={inputCls} placeholder="NIM" value={f.nim} onChange={set('nim')} inputMode="numeric" />
        <input required className={inputCls} placeholder="Nama lengkap" value={f.nama} onChange={set('nama')} />
        <input required type="email" className={inputCls} placeholder="Email kampus (nim@utb.ac.id)" value={f.email} onChange={set('email')} />
        <div>
          <label className="mb-1 block text-xs font-semibold">No. WhatsApp <span className="text-red-600">*</span></label>
          <input required inputMode="tel" className={inputCls} placeholder="081234567890" value={f.no_wa} onChange={set('no_wa')} />
          <p className="mt-1 text-[11px] text-charcoal/50">Wajib diisi untuk notifikasi peminjaman &amp; denda.</p>
        </div>
        <input required type="password" minLength={8} className={inputCls} placeholder="Password (min. 8 karakter)" value={f.password} onChange={set('password')} />
        <input required type="password" className={inputCls} placeholder="Ulangi password" value={f.password_confirmation} onChange={set('password_confirmation')} />
        <button disabled={busy} className={`${btnPill} w-full`}>{busy ? 'Memproses…' : 'Daftar'}</button>
      </form>
    </Shell>
  )
}
