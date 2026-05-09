import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Déconnecté');
  };

  const isActive = (path) => location.pathname.startsWith(path) ? 'nav-tab active' : 'nav-tab';

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        <div className="logo-hex">D</div>
        DiploChain
      </Link>
      <div className="nav-tabs">
        <Link to="/" className={location.pathname === '/' ? 'nav-tab active' : 'nav-tab'}>
          Accueil
        </Link>
        <Link to="/verify" className={isActive('/verify')}>
          Vérifier
        </Link>
        {user?.role === 'super_admin' && (
          <Link to="/admin" className={isActive('/admin')}>Ministère</Link>
        )}
        {user?.role === 'institution' && (
          <Link to="/institution" className={isActive('/institution')}>Établissement</Link>
        )}
        {user?.role === 'graduate' && (
          <Link to="/graduate" className={isActive('/graduate')}>Mon Portefeuille</Link>
        )}
        {user ? (
          <button className="nav-tab" onClick={handleLogout}>Déconnexion</button>
        ) : (
          <Link to="/login" className={isActive('/login')}>Connexion</Link>
        )}
      </div>
    </nav>
  );
}
