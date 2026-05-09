import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Rediriger si déjà connecté
  useEffect(() => {
    if (user) {
      if (user.role === 'super_admin') navigate('/admin');
      else if (user.role === 'institution') navigate('/institution');
      else navigate('/graduate');
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const role = await login(form.email, form.password);
      toast.success('Connexion réussie !');
      if (role === 'super_admin') navigate('/admin');
      else if (role === 'institution') navigate('/institution');
      else navigate('/graduate');
    } catch {
      toast.error('Identifiants incorrects');
    } finally { setLoading(false); }
  };

  return (
    <div className="page" style={{ maxWidth: 460, paddingTop: '4rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div className="logo-hex" style={{ width: 50, height: 50, fontSize: 20, margin: '0 auto 1rem' }}>D</div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Connexion</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 6 }}>
          Accédez à votre espace DiploChain
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ marginBottom: 14 }}>
            <label>Email</label>
            <input type="email" placeholder="admin@diplochain.bf"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input type="password" placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading
              ? <><span className="spinner" />Connexion...</>
              : 'Se connecter'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.82rem', color: 'var(--muted)' }}>
          Établissement ?{' '}
          <Link to="/register" style={{ color: 'var(--gold)' }}>Créer un compte</Link>
        </p>
      </div>
    </div>
  );
}
