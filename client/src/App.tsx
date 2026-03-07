import { Routes, Route, Navigate } from 'react-router-dom'
import { isAuthenticated } from './lib/auth.js'
import LoginPage from './pages/LoginPage.tsx'
import HomePage from './pages/HomePage.tsx'

// ProtectedRoute — redirects to login if not authenticated
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
