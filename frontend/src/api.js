import axios from 'axios'

const TOKEN_KEY = 'utb_token'

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '')

export const API_BASE_URL = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl}/api`
  : '/api'

export const BACKEND_ORIGIN = rawApiUrl.replace(/\/api$/, '')

export const assetUrl = (path) => {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return BACKEND_ORIGIN ? `${BACKEND_ORIGIN}${path.startsWith('/') ? '' : '/'}${path}` : path
}

const api = axios.create({ baseURL: API_BASE_URL, headers: { Accept: 'application/json' } })

api.interceptors.request.use((cfg) => {
  const t = tokenStore.get()
  if (t) cfg.headers.Authorization = `Bearer ${t}`
  return cfg
})

api.interceptors.response.use(
  (r) => r,
  (e) => {
    // Token kedaluwarsa/dicabut: bersihkan sesi dan arahkan ke login.
    if (e.response?.status === 401 && tokenStore.get()) {
      tokenStore.clear()
      window.location.href = '/masuk'
    }
    return Promise.reject(e)
  },
)

export const errMsg = (e) => {
  const d = e.response?.data
  if (d?.errors) return Object.values(d.errors).flat().join(' ')
  return d?.message || 'Terjadi kesalahan. Pastikan server backend berjalan.'
}

export const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 0 })
export const tgl = (d) => (d ? new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-')
export const tglPendek = (d) => (d ? new Date(d).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-')

export default api
