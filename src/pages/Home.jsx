import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Home() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ totalDiplomas: 0, totalInstitutions: 0, totalVerifications: 0 });

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="page">
      <div style={{ textAlign: 'center', padding: '2rem 0 3rem' }}>
        <div className="logo-hex" style={{ width: 70, height: 70, fontSize: 28, margin: '0 auto 1.2rem' }}>D</div>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: 10 }}>DiploChain</h1>
        <p style={{ color: 'var(--muted)', maxWidth: 480, margin: '0 auto', lineHeight: 1.7 }}>
          Registre blockchain infalsifiable des diplômes du Burkina Faso.<br />
          Émission, vérification et authenticité en temps réel.
        </p>
      </div>

      <div className="stats-row">
        <div className="stat-card">
          <div className="stat-label">Diplômes émis</div>
          <div className="stat-value">{stats.totalDiplomas}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Sur la blockchain</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Établissements</div>
          <div className="stat-value">{stats.totalInstitutions}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Accrédités</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Vérifications</div>
          <div className="stat-value">{stats.totalVerifications}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Effectuées</div>
        </div>
      </div>

      <div className="section-title">Comment ça marche</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: '2.5rem' }}>
        {[
          { num: '01', title: 'Ministère accrédite', desc: "Le ministère autorise les établissements à émettre des diplômes", page: '/admin' },
          { num: '02', title: 'Établissement émet', desc: "Le diplôme est signé cryptographiquement et gravé sur la blockchain", page: '/institution' },
          { num: '03', title: 'Recruteur vérifie', desc: "N'importe qui peut vérifier en 3 secondes, gratuitement", page: '/verify' },
        ].map(item => (
          <div key={item.num} className="card" style={{ cursor: 'pointer', textAlign: 'center' }}
            onClick={() => navigate(item.page)}>
            <div style={{ fontSize: '1.5rem', color: 'var(--gold)', marginBottom: 10, fontFamily: 'JetBrains Mono' }}>{item.num}</div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>{item.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.5 }}>{item.desc}</div>
          </div>
        ))}
      </div>

      <div className="section-title">Contrat déployé</div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div className="stat-label">Réseau</div>
            <div style={{ color: 'var(--gold)', fontWeight: 600 }}>Polygon Amoy Testnet</div>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div className="stat-label">Adresse du contrat</div>
            <div className="hash-display mono"
              onClick={() => { navigator.clipboard.writeText(import.meta.env.VITE_CONTRACT_ADDRESS); }}>
              {import.meta.env.VITE_CONTRACT_ADDRESS}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
