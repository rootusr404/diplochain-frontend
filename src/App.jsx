import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Verify from './pages/Verify';
import Admin from './pages/Admin';
import Institution from './pages/Institution';
import Graduate from './pages/Graduate';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          {/* Pages publiques */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/verify/:diplomaId" element={<Verify />} />

          {/* Pages protégées */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['super_admin']}>
              <Admin />
            </ProtectedRoute>
          } />
          <Route path="/institution" element={
            <ProtectedRoute roles={['institution']}>
              <Institution />
            </ProtectedRoute>
          } />
          <Route path="/graduate" element={
            <ProtectedRoute roles={['graduate']}>
              <Graduate />
            </ProtectedRoute>
          } />

          {/* Route inconnue */}
          <Route path="*" element={<Home />} />
        </Routes>
        <Toaster position="bottom-right"
          toastOptions={{
            style: { background: '#162040', color: '#fff', border: '1px solid #1e2d4a' }
          }} />
      </BrowserRouter>
    </AuthProvider>
  );
}
