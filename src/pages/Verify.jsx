import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function Verify() {
  const { diplomaId } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(diplomaId || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (diplomaId) handleVerify(diplomaId);
  }, [diplomaId]);

  const handleVerify = async (id) => {
    const target = id || input.trim();
    if (!target) return toast.error('Entrez un identifiant');
    setLoading(true);
    setResult(null);
    try {
      const res = await api.get(`/verify/${target}`);
      setResult(res.data);
    } catch (err) {
      setResult({
        result: 'not_found',
        message: 'Aucun diplôme correspondant trouvé sur DiploChain.'
      });
    } finally {
      setLoading(false);
    }
  };

  const ResultCard = () => {
    if (!result) return null;
    const isAuthentic = result.result === 'authentic';
    const isRevoked = result.result === 'revoked';
    const isNotFound = result.result === 'not_found';

    return (
      <div className="fade-in" style={{
        borderRadius: 14, padding: '1.5rem', marginTop: '1.4rem',
        border: `1px solid ${isAuthentic ? 'rgba(46,204,113,0.4)' : isRevoked ? 'rgba(201,168,76,0.4)' : 'rgba(231,76,60,0.4)'}`,
        background: isAuthentic ? 'rgba(30,140,90,0.1)' : isRevoked ? 'rgba(201,168,76,0.08)' : 'rgba(192,57,43,0.1)'
      }}>
        {/* Badge statut */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: 20,
            background: isAuthentic ? 'rgba(46,204,113,0.2)' : isRevoked ? 'rgba(201,168,76,0.2)' : 'rgba(231,76,60,0.2)'
          }}>
            {isAuthentic ? '✓' : isRevoked ? '⚠' : '✗'}
          </div>
          <div>
            <div style={{
              fontWeight: 700, fontSize: '1rem',
              color: isAuthentic ? '#2ecc71' : isRevoked ? 'var(--gold)' : '#e74c3c'
            }}>
              {isAuthentic ? 'DIPLÔME AUTHENTIQUE' : isRevoked ? 'DIPLÔME RÉVOQUÉ' : 'DIPLÔME NON RECONNU'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginTop: 2 }}>
              {isAuthentic ? 'Vérifié sur la blockchain Polygon · Signature valide' :
               isRevoked ? "Ce diplôme a été révoqué par l'établissement émetteur" :
               'Aucune correspondance trouvée sur DiploChain'}
            </div>
          </div>
        </div>

        {result.diploma && (
          <>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: 12, marginTop: 16
            }}>
              {[
                ['Nom', result.diploma.graduate_name],
                ['Prénom', result.diploma.graduate_firstname],
                ['Type de diplôme', result.diploma.diploma_type],
                ['Spécialité', result.diploma.specialty],
                ['Mention', result.diploma.mention],
                ['Année', result.diploma.graduation_year],
                ['Établissement', result.diploma.institution],
                ['ID DiploChain', result.diploma.diploma_id],
              ].map(([k, v]) => v && (
                <div key={k}>
                  <div style={{ fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)' }}>{k}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: 2 }}>{v}</div>
                </div>
              ))}
            </div>

            {result.diploma.tx_hash && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 4 }}>Transaction blockchain</div>
                <div className="hash-display mono"
                  onClick={() => window.open(result.diploma.polygonscan, '_blank')}>
                  {result.diploma.tx_hash}
                  <span style={{ marginLeft: 8, fontSize: '0.65rem', color: 'var(--gold)' }}>↗ Polygonscan</span>
                </div>
              </div>
            )}

            <div style={{ marginTop: 12, fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ color: 'var(--gold)' }}>⏱</span>
              Vérifié en temps réel · 0 FCFA · Sans compte requis
            </div>
          </>
        )}

        {isNotFound && (
          <div style={{ marginTop: 12, padding: '12px 16px', background: 'rgba(231,76,60,0.1)', borderRadius: 10, fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.6 }}>
            Ce document pourrait être falsifié ou non enregistré sur DiploChain.<br />
            <strong style={{ color: '#e74c3c' }}>Signalez toute tentative de fraude aux autorités compétentes.</strong>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <div className="section-title">Vérification d'un diplôme</div>
      <div className="card">
        <p style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '1.2rem', lineHeight: 1.6 }}>
          Entrez l'identifiant DiploChain fourni par le candidat. La vérification est instantanée, gratuite et publique.
        </p>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            placeholder="Ex: DC-2025-UNI-12345"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleVerify()}
            style={{ flex: 1 }}
          />
          <button className="btn btn-primary" style={{ width: 'auto', margin: 0 }}
            onClick={() => handleVerify()} disabled={loading}>
            {loading ? <span className="spinner" /> : '🔍'} Vérifier
          </button>
        </div>
        <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 8 }}>
          Scannez le QR code du diplôme ou collez l'identifiant reçu
        </div>
        <ResultCard />
      </div>
    </div>
  );
}
