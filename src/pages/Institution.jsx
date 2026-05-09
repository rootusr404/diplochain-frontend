import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Institution() {
  const [tab, setTab] = useState('emit');
  const [diplomas, setDiplomas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const [form, setForm] = useState({
    graduate_name: '', graduate_firstname: '', graduate_student_number: '',
    graduate_birth_date: '', graduate_email: '', graduate_phone: '',
    diploma_type: '', specialty: '', mention: '', graduation_year: ''
  });

  useEffect(() => {
    if (tab === 'list') fetchDiplomas();
  }, [tab]);

  const fetchDiplomas = async () => {
    try {
      const res = await api.get('/diplomas');
      setDiplomas(res.data);
    } catch { toast.error('Erreur de chargement'); }
  };

  const handleEmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await api.post('/diplomas/issue', form);
      setResult(res.data);
      toast.success('Diplôme enregistré sur la blockchain ! ✅');
      setForm({
        graduate_name: '', graduate_firstname: '', graduate_student_number: '',
        graduate_birth_date: '', graduate_email: '', graduate_phone: '',
        diploma_type: '', specialty: '', mention: '', graduation_year: ''
      });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'émission');
    } finally { setLoading(false); }
  };

  const handleBatch = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/diplomas/issue-batch', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      toast.success(`Batch de ${res.data.diploma_count} diplômes émis ! ✅`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur batch');
    } finally {
      setLoading(false);
      fileRef.current.value = '';
    }
  };

  const handleRevoke = async (id) => {
    if (!confirm('Révoquer ce diplôme ?')) return;
    try {
      await api.patch(`/diplomas/${id}/revoke`);
      toast.success('Diplôme révoqué');
      fetchDiplomas();
    } catch { toast.error('Erreur'); }
  };

  const tabs = [
    { key: 'emit', label: '+ Émettre un diplôme' },
    { key: 'batch', label: '⬆ Émission en masse' },
    { key: 'list', label: '📋 Mes diplômes' },
  ];

  return (
    <div className="page">
      <div className="section-title">Espace Établissement</div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '1.5rem',
        background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{
              padding: '8px 18px', borderRadius: 7, border: 'none', cursor: 'pointer',
              fontFamily: 'Sora', fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.2s',
              background: tab === t.key ? 'var(--gold)' : 'transparent',
              color: tab === t.key ? 'var(--navy)' : 'var(--muted)'
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ÉMISSION SIMPLE */}
      {tab === 'emit' && (
        <div className="card">
          <form onSubmit={handleEmit}>
            <div className="form-grid">
              {[
                { id: 'graduate_name', label: 'Nom', placeholder: 'SAWADOGO' },
                { id: 'graduate_firstname', label: 'Prénom', placeholder: 'Aminata' },
                { id: 'graduate_student_number', label: 'Numéro étudiant', placeholder: 'UBB-2024-04571' },
                { id: 'graduate_birth_date', label: 'Date de naissance', type: 'date' },
                { id: 'graduate_email', label: 'Email diplômé', placeholder: 'email@example.com', type: 'email' },
                { id: 'graduate_phone', label: 'Téléphone', placeholder: '+226 00 00 00 00' },
                { id: 'specialty', label: 'Spécialité / Filière', placeholder: 'Génie Logiciel' },
                { id: 'graduation_year', label: 'Année d\'obtention', placeholder: '2025', type: 'number' },
              ].map(f => (
                <div key={f.id} className="form-group">
                  <label>{f.label}</label>
                  <input type={f.type || 'text'} placeholder={f.placeholder}
                    value={form[f.id]} onChange={e => setForm({ ...form, [f.id]: e.target.value })} />
                </div>
              ))}
              <div className="form-group">
                <label>Type de diplôme</label>
                <select value={form.diploma_type} onChange={e => setForm({ ...form, diploma_type: e.target.value })} required>
                  <option value="">— Sélectionner —</option>
                  {['Licence', 'Master', 'Doctorat', 'BTS', 'DUT', 'Ingénieur', 'BEPC', 'BAC'].map(v =>
                    <option key={v}>{v}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Mention</label>
                <select value={form.mention} onChange={e => setForm({ ...form, mention: e.target.value })} required>
                  <option value="">— Sélectionner —</option>
                  {['Passable', 'Assez Bien', 'Bien', 'Très Bien'].map(v =>
                    <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? <><span className="spinner" />Transaction en cours...</> : 'Signer et enregistrer sur la blockchain'}
            </button>
          </form>

          {result && (
            <div className="fade-in" style={{ marginTop: '1.4rem', padding: '1.2rem',
              background: 'rgba(30,140,90,0.1)', border: '1px solid rgba(46,204,113,0.3)', borderRadius: 12 }}>
              <div style={{ color: '#2ecc71', fontWeight: 700, marginBottom: 10 }}>✓ Diplôme enregistré sur la blockchain</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 4 }}>Identifiant DiploChain</div>
              <div className="hash-display mono"
                onClick={() => { navigator.clipboard.writeText(result.diploma_id); toast.success('Copié !'); }}>
                {result.diploma_id}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 10, marginBottom: 4 }}>Transaction</div>
              <div className="hash-display mono"
                onClick={() => window.open(result.polygonscan, '_blank')}>
                {result.tx_hash} ↗
              </div>
            </div>
          )}
        </div>
      )}

      {/* ÉMISSION EN MASSE */}
      {tab === 'batch' && (
        <div className="card">
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem', lineHeight: 1.7, marginBottom: '1.2rem' }}>
            Importez un fichier CSV pour émettre plusieurs diplômes en une seule transaction blockchain (Merkle Tree).
            Colonnes requises : <span className="mono" style={{ color: 'var(--gold)', fontSize: '0.78rem' }}>
              graduate_name, graduate_firstname, diploma_type, specialty, mention, graduation_year, graduate_email, graduate_phone
            </span>
          </p>

          <div style={{ border: '2px dashed var(--border2)', borderRadius: 12, padding: '2.5rem',
            textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.2s' }}
            onClick={() => fileRef.current.click()}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--gold)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border2)'}>
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>📄</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {loading ? 'Traitement en cours...' : 'Cliquez pour sélectionner un fichier CSV'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
              Une seule transaction pour tout le batch — économie maximale de gas fees
            </div>
            <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }}
              onChange={handleBatch} disabled={loading} />
          </div>

          {loading && (
            <div style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--gold)' }}>
              <span className="spinner" style={{ borderTopColor: 'var(--gold)' }} />
              Construction du Merkle Tree et envoi sur la blockchain...
            </div>
          )}

          {result && result.diploma_count && (
            <div className="fade-in" style={{ marginTop: '1.4rem', padding: '1.2rem',
              background: 'rgba(30,140,90,0.1)', border: '1px solid rgba(46,204,113,0.3)', borderRadius: 12 }}>
              <div style={{ color: '#2ecc71', fontWeight: 700, marginBottom: 10 }}>
                ✓ {result.diploma_count} diplômes enregistrés en 1 transaction
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 4 }}>Merkle Root</div>
              <div className="hash-display mono">{result.merkle_root}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 10, marginBottom: 4 }}>Transaction</div>
              <div className="hash-display mono"
                onClick={() => window.open(result.polygonscan, '_blank')}>
                {result.tx_hash} ↗
              </div>
            </div>
          )}
        </div>
      )}

      {/* LISTE DES DIPLÔMES */}
      {tab === 'list' && (
        <div className="card">
          {diplomas.length === 0 ? (
            <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '2rem' }}>
              Aucun diplôme émis pour l'instant.
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Identifiant</th>
                    <th>Diplômé</th>
                    <th>Diplôme</th>
                    <th>Année</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {diplomas.map(d => (
                    <tr key={d.id}>
                      <td><span className="mono" style={{ fontSize: '0.78rem', color: 'var(--gold)' }}>{d.diploma_id}</span></td>
                      <td style={{ fontWeight: 600 }}>{d.graduate_firstname} {d.graduate_name}</td>
                      <td style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{d.diploma_type} — {d.specialty}</td>
                      <td>{d.graduation_year}</td>
                      <td>
                        <span className={`badge ${d.status === 'emis' ? 'badge-success' : 'badge-danger'}`}>
                          {d.status === 'emis' ? 'Émis' : 'Révoqué'}
                        </span>
                      </td>
                      <td>
                        {d.status === 'emis' && (
                          <button className="btn btn-danger" style={{ padding: '5px 12px', fontSize: '0.78rem' }}
                            onClick={() => handleRevoke(d.diploma_id)}>
                            Révoquer
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
