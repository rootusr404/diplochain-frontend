import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Admin() {
  const [institutions, setInstitutions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [inst, st] = await Promise.all([
        api.get('/admin/institutions'),
        api.get('/admin/stats')
      ]);
      setInstitutions(inst.data);
      setStats(st.data);
    } catch { toast.error('Erreur de chargement'); }
  };

  const handleAccredit = async (id, name) => {
    if (!confirm(`Accréditer "${name}" sur la blockchain ?`)) return;
    setLoading(id);
    try {
      const res = await api.patch(`/admin/institutions/${id}/accredit`);
      toast.success(`✅ ${name} accrédité ! TX: ${res.data.txHash?.substring(0, 20)}...`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur blockchain');
    } finally { setLoading(null); }
  };

  const handleRevoke = async (id, name) => {
    if (!confirm(`Révoquer "${name}" ? Ses diplômes resteront vérifiables.`)) return;
    setLoading(id);
    try {
      await api.patch(`/admin/institutions/${id}/revoke`);
      toast.success(`${name} révoqué`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erreur');
    } finally { setLoading(null); }
  };

  const statusBadge = (status) => {
    const map = {
      pending:    ['badge-gold',    '⏳ En attente'],
      accredited: ['badge-success', '✓ Accrédité'],
      revoked:    ['badge-danger',  '✗ Révoqué']
    };
    const [cls, label] = map[status] || ['badge-muted', status];
    return <span className={`badge ${cls}`}>{label}</span>;
  };

  const filtered = institutions.filter(i =>
    filter === 'all' ? true : i.status === filter
  );

  const counts = {
    all: institutions.length,
    pending: institutions.filter(i => i.status === 'pending').length,
    accredited: institutions.filter(i => i.status === 'accredited').length,
    revoked: institutions.filter(i => i.status === 'revoked').length,
  };

  return (
    <div className="page">
      <div className="section-title">Tableau de bord — Ministère</div>

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Total diplômes</div>
          <div className="stat-value">{stats.totalDiplomas || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Sur la blockchain</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Établissements actifs</div>
          <div className="stat-value">{stats.totalInstitutions || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Accrédités</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Vérifications totales</div>
          <div className="stat-value">{stats.totalVerifications || 0}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Effectuées</div>
        </div>
      </div>

      {/* Alerte en attente */}
      {counts.pending > 0 && (
        <div style={{
          padding: '12px 16px', marginBottom: '1.5rem',
          background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.35)',
          borderRadius: 12, display: 'flex', alignItems: 'center', gap: 10
        }}>
          <span style={{ fontSize: '1.2rem' }}>⏳</span>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--gold)', fontSize: '0.9rem' }}>
              {counts.pending} établissement{counts.pending > 1 ? 's' : ''} en attente de validation
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
              Vérifiez les dossiers ci-dessous et accréditez les établissements conformes
            </div>
          </div>
        </div>
      )}

      <div className="section-title">Gestion des établissements</div>

      {/* Filtres */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '1.2rem',
        background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {[
          { key: 'all', label: `Tous (${counts.all})` },
          { key: 'pending', label: `⏳ En attente (${counts.pending})` },
          { key: 'accredited', label: `✓ Accrédités (${counts.accredited})` },
          { key: 'revoked', label: `✗ Révoqués (${counts.revoked})` },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            style={{
              padding: '7px 14px', borderRadius: 7, border: 'none', cursor: 'pointer',
              fontFamily: 'Sora', fontSize: '0.8rem', fontWeight: 600, transition: 'all 0.2s',
              background: filter === f.key ? 'var(--gold)' : 'transparent',
              color: filter === f.key ? 'var(--navy)' : 'var(--muted)'
            }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: 12 }}>🏫</div>
          <p style={{ color: 'var(--muted)' }}>
            {filter === 'pending'
              ? 'Aucun établissement en attente de validation.'
              : 'Aucun établissement dans cette catégorie.'}
          </p>
        </div>
      ) : (
        filtered.map(inst => (
          <div key={inst.id} className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between',
              alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%',
                    background: 'rgba(201,168,76,0.15)',
                    border: '1px solid rgba(201,168,76,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, color: 'var(--gold)', fontSize: '0.85rem', flexShrink: 0
                  }}>
                    {inst.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{inst.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{inst.email}</div>
                  </div>
                  {statusBadge(inst.status)}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 10 }}>
                  {[
                    ['Type', inst.type === 'university' ? 'Université' : inst.type === 'school' ? 'Grande École' : 'Centre de Formation'],
                    ['Responsable', inst.contact_name || '—'],
                    ['Téléphone', inst.contact_phone || '—'],
                    ['N° Accréditation', inst.accreditation_number || '—'],
                    ['Inscription', new Date(inst.created_at).toLocaleDateString('fr-FR')],
                    inst.accredited_at ? ['Accrédité le', new Date(inst.accredited_at).toLocaleDateString('fr-FR')] : ['', ''],
                  ].filter(([k]) => k).map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--muted)' }}>{k}</div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{v}</div>
                    </div>
                  ))}
                </div>

                {inst.wallet_address && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: 3 }}>
                      Wallet blockchain
                    </div>
                    <div className="hash-display mono" style={{ fontSize: '0.68rem' }}
                      onClick={() => { navigator.clipboard.writeText(inst.wallet_address); toast.success('Adresse copiée !'); }}>
                      {inst.wallet_address}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 160 }}>
                {inst.status === 'pending' && (
                  <button className="btn btn-primary"
                    style={{ margin: 0, padding: '10px 20px', fontSize: '0.85rem' }}
                    onClick={() => handleAccredit(inst.id, inst.name)}
                    disabled={loading === inst.id}>
                    {loading === inst.id
                      ? <><span className="spinner" />En cours...</>
                      : '✓ Accréditer'}
                  </button>
                )}
                {inst.status === 'accredited' && (
                  <button className="btn btn-danger"
                    style={{ padding: '10px 20px', fontSize: '0.85rem' }}
                    onClick={() => handleRevoke(inst.id, inst.name)}
                    disabled={loading === inst.id}>
                    {loading === inst.id ? <><span className="spinner" />...</> : '✗ Révoquer'}
                  </button>
                )}
                {inst.status === 'revoked' && (
                  <button className="btn btn-outline"
                    style={{ padding: '10px 20px', fontSize: '0.85rem' }}
                    onClick={() => handleAccredit(inst.id, inst.name)}
                    disabled={loading === inst.id}>
                    Ré-accréditer
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
