import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth.jsx'
import Layout from './components/Layout.jsx'
import { Spinner } from './ui.jsx'
import Catalog from './pages/Catalog.jsx'
import BookDetail from './pages/BookDetail.jsx'
import { Login, Register } from './pages/Auth.jsx'
import StudentDashboard from './pages/StudentDashboard.jsx'
import StaffHome from './pages/staff/StaffHome.jsx'
import Circulation from './pages/staff/Circulation.jsx'
import StaffBooks from './pages/staff/StaffBooks.jsx'
import Labels from './pages/staff/Labels.jsx'
import Fines from './pages/staff/Fines.jsx'
import StaffRequests from './pages/staff/StaffRequests.jsx'

function Protected({ role, children }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/masuk" replace />
  if (user.role !== role) return <Navigate to={user.role === 'petugas' ? '/staff' : '/dasbor'} replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Catalog />} />
        <Route path="buku/:id" element={<BookDetail />} />
        <Route path="masuk" element={<Login />} />
        <Route path="daftar" element={<Register />} />
        <Route path="dasbor" element={<Protected role="mahasiswa"><StudentDashboard /></Protected>} />
        <Route path="staff" element={<Protected role="petugas"><StaffHome /></Protected>} />
        <Route path="staff/sirkulasi" element={<Protected role="petugas"><Circulation /></Protected>} />
        <Route path="staff/buku" element={<Protected role="petugas"><StaffBooks /></Protected>} />
        <Route path="staff/label" element={<Protected role="petugas"><Labels /></Protected>} />
        <Route path="staff/denda" element={<Protected role="petugas"><Fines /></Protected>} />
        <Route path="staff/usulan" element={<Protected role="petugas"><StaffRequests /></Protected>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
