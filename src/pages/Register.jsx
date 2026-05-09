import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Register() {
  const [form, setForm] = useState({
    email: '', password: '', confirm_password: '',
    name: '', type: 'university',
    accreditation_number: '', contact_name: '', contact_phone: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      return toast.error('Les mots de passe ne correspondent pas');
    }
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      toast.success('Inscription réussie ! En attente de validation par le Ministère.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally { setLoading(false); }
  };

  return (
    <div className="page" style={{ maxWidth: 560, paddingTop: '3rem' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div className="logo-hex" style={{ width: 50, height: 50, fontSize: 20, margin: '0 auto 1rem' }}>D</div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Inscription Établissement</h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginTop: 6 }}>
          Créez votre compte pour émettre des diplômes sur DiploChain
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>

          <div className="section-title" style={{ marginBottom: '1rem' }}>Informations du compte</div>
          <div className="form-grid">
            <div className="form-group full">
              <label>Email officiel</label>
              <input type="email" placeholder="secretariat@universite.bf"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Mot de passe</label>
              <input type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <input type="password" placeholder="••••••••"
                value={form.confirm_password} onChange={e => setForm({ ...form, confirm_password: e.target.value })} required />
            </div>
          </div>

          <div className="section-title" style={{ margin: '1.5rem 0 1rem' }}>Informations de l'établissement</div>
          <div className="form-grid">
            <div className="form-group full">
              <label>Nom officiel de l'établissement</label>
              <input type="text" placeholder="Université Joseph Ki-Zerbo"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Type d'établissement</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                <option value="university">Université</option>
                <option value="school">Grande École</option>
                <option value="training_center">Centre de Formation</option>
              </select>
            </div>
            <div className="form-group">
              <label>Numéro d'accréditation MESRSI</label>
              <input type="text" placeholder="MESRSI-2024-001"
                value={form.accreditation_number} onChange={e => setForm({ ...form, accreditation_number: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Nom du responsable</label>
              <input type="text" placeholder="Dr. Jean OUEDRAOGO"
                value={form.contact_name} onChange={e => setForm({ ...form, contact_name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Téléphone du responsable</label>
              <input type="text" placeholder="+226 00 00 00 00"
                value={form.contact_phone} onChange={e => setForm({ ...form, contact_phone: e.target.value })} />
            </div>
          </div>

          <div style={{ marginTop: '1.2rem', padding: '12px 16px',
            background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)',
            borderRadius: 10, fontSize: '0.8rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            ⚠ Votre compte sera en attente de validation par le Ministère avant de pouvoir émettre des diplômes.
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" />Inscription en cours...</> : 'Créer mon compte'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: '0.82rem', color: 'var(--muted)' }}>
          Déjà un compte ?{' '}
          <Link to="/login" style={{ color: 'var(--gold)' }}>Se connecter</Link>
        </p>
      </div>
    </div>
  );
}
