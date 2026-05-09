import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Graduate() {
  const [diplomas, setDiplomas] = useState([]);
  const [selected, setSelected] = useState(null);
  const [qr, setQr] = useState(null);
  const [shareUrl, setShareUrl] = useState(null);
  const [history, setHistory] = useState([]);
  const [tab, setTab] = useState('wallet');

  useEffect(() => { fetchDiplomas(); }, []);

  const fetchDiplomas = async () => {
    try {
      const res = await api.get('/graduate/diplomas');
      setDiplomas(res.data);
    } catch { toast.error('Erreur de chargement'); }
  };

  const handleSelect = async (d) => {
    setSelected(d);
    setQr(null);
    setShareUrl(null);
    setHistory([]);
    setTab('detail');
  };

  const handleQR = async () => {
    try {
      const res = await api.get(`/graduate/diplomas/${selected.diploma_id}/qrcode`);
      setQr(res.data.qr_code);
    } catch { toast.error('Erreur QR code'); }
  };

  const handleShare = async () => {
    try {
      const res = await api.post(`/graduate/diplomas/${selected.diploma_id}/share`);
      setShareUrl(res.data.share_url);
      navigator.clipboard.writeText(res.data.share_url);
      toast.success('Lien copié dans le presse-papiers !');
    } catch { toast.error('Erreur de partage'); }
  };

  const handlePDF = async () => {
    try {
      const res = await api.get(`/graduate/diplomas/${selected.diploma_id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `DiploChain-${selected.diploma_id}.pdf`;
      a.click();
    } catch { toast.error('Erreur PDF'); }
  };

  const handleHistory = async () => {
    try {
      const res = await api.get(`/graduate/diplomas/${selected.diploma_id}/history`);
      setHistory(res.data);
      setTab('history');
    } catch { toast.error('Erreur historique'); }
  };

  return (
    <div className="page">
      <div className="section-title">Mon Portefeuille Numérique</div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: '1.5rem',
        background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {[
          { key: 'wallet', label: '🎓 Mes diplômes' },
          ...(selected ? [
            { key: 'detail', label: '📄 Détail' },
            { key: 'history', label: '👁 Historique' },
          ] : [])
        ].map(t => (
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

      {/* LISTE DIPLÔMES */}
      {tab === 'wallet' && (
        diplomas.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🎓</div>
            <p style={{ color: 'var(--muted)' }}>Aucun diplôme associé à votre compte pour l'instant.</p>
          </div>
        ) : (
          diplomas.map(d => (
            <div key={d.id} className="card card-gold-top"
              style={{ cursor: 'pointer', transition: 'transform 0.15s' }}
              onClick={() => handleSelect(d)}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Diplôme universitaire
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, margin: '4px 0' }}>
                    {d.diploma_type} en {d.specialty}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                    {d.institution_name} · {d.graduation_year}
                  </div>
                  <div style={{ marginTop: 8, display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className={`badge ${d.status === 'emis' ? 'badge-success' : 'badge-danger'}`}>
                      {d.status === 'emis' ? '✓ Vérifié blockchain' : '✗ Révoqué'}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Mention : {d.mention}</span>
                  </div>
                </div>
                <div style={{ color: 'var(--gold)', fontSize: '1.5rem', fontFamily: 'JetBrains Mono', fontWeight: 700 }}>
                  {d.graduation_year}
                </div>
              </div>
            </div>
          ))
        )
      )}

      {/* DÉTAIL DIPLÔME */}
      {tab === 'detail' && selected && (
        <div>
          <div className="card card-gold-top">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>{selected.diploma_type}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>{selected.institution_name}</div>
              </div>
              <span className={`badge ${selected.status === 'emis' ? 'badge-success' : 'badge-danger'}`}>
                {selected.status === 'emis' ? '✓ Authentique' : '✗ Révoqué'}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              {[
                ['Spécialité', selected.specialty],
                ['Mention', selected.mention],
                ['Année', selected.graduation_year],
                ['Identifiant', selected.diploma_id],
              ].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--muted)' }}>{k}</div>
                  <div style={{ fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
              <button className="btn btn-outline" onClick={handleQR}>📱 QR Code</button>
              <button className="btn btn-outline" onClick={handleShare}>🔗 Partager</button>
              <button className="btn btn-outline" onClick={handlePDF}>⬇ PDF</button>
              <button className="btn btn-outline" onClick={handleHistory}>👁 Historique</button>
            </div>

            {/* QR Code */}
            {qr && (
              <div className="fade-in" style={{ marginTop: 16, textAlign: 'center' }}>
                <div className="section-title">QR Code officiel</div>
                <img src={qr} alt="QR Code DiploChain" style={{ width: 180, borderRadius: 12, border: '4px solid var(--gold)' }} />
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 8 }}>
                  Scannez pour vérifier ce diplôme
                </div>
              </div>
            )}

            {/* Lien de partage */}
            {shareUrl && (
              <div className="fade-in" style={{ marginTop: 16 }}>
                <div className="section-title">Lien de partage</div>
                <div className="hash-display" onClick={() => { navigator.clipboard.writeText(shareUrl); toast.success('Copié !'); }}>
                  {shareUrl}
                  <span style={{ marginLeft: 8, fontSize: '0.65rem', color: 'var(--gold)' }}>📋 Copier</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 6 }}>
                  Valide 30 jours · Révocable à tout moment
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* HISTORIQUE */}
      {tab === 'history' && (
        <div className="card">
          <div className="section-title">Historique des consultations</div>
          {history.length === 0 ? (
            <p style={{ color: 'var(--muted)', textAlign: 'center', padding: '2rem' }}>
              Aucune consultation enregistrée.
            </p>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Méthode</th>
                    <th>Résultat</th>
                    <th>Organisation</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(h => (
                    <tr key={h.id}>
                      <td style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                        {new Date(h.verified_at).toLocaleString('fr-FR')}
                      </td>
                      <td><span className="badge badge-muted">{h.verification_method}</span></td>
                      <td>
                        <span className={`badge ${h.result === 'authentic' ? 'badge-success' : 'badge-danger'}`}>
                          {h.result}
                        </span>
                      </td>
                      <td style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>
                        {h.verifier_organization || '—'}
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
