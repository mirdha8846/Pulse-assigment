import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChevronRight, Loader2, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Protocol Authentication Failure');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fafafa' }}>
      <div className="p-card animate-entrance" style={{ maxWidth: '480px', width: '100%', padding: '4rem', paddingBottom: '3.5rem', backgroundColor: '#ffffff', borderRadius: '32px' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
             <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--brand)' }}></div>
             <h1 className="font-black" style={{ fontSize: '2.25rem', letterSpacing: '-0.075em', color: 'var(--foreground)' }}>VIDEOVAULT</h1>
          </div>
          <p className="text-slate font-bold text-xs uppercase letter-spacing-0.05em">Access Protocol</p>
        </div>

        {error && (
          <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', color: 'var(--error)', padding: '1rem', borderRadius: '12px', marginBottom: '2rem', fontSize: '0.8125rem', fontWeight: '800', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label className="text-xs font-black text-slate" style={{ display: 'block', marginBottom: '0.625rem', textTransform: 'uppercase' }}>Security ID</label>
            <input 
              type="email" 
              className="p-input" 
              placeholder="name@nexus.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.625rem' }}>
              <label className="text-xs font-black text-slate" style={{ textTransform: 'uppercase' }}>Security Key</label>
              <span className="text-xs font-bold text-brand" style={{ cursor: 'pointer' }}>RECOVERY</span>
            </div>
            <input 
              type="password" 
              className="p-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading} className="p-button p-button-brand" style={{ width: '100%', height: '3.75rem', fontSize: '1rem' }}>
            {loading ? <Loader2 size={24} className="animate-spin" /> : "AUTHENTICATE"}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <p style={{ marginTop: '3.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.875rem', fontWeight: '800' }}>
          NEW ASSOCIATE? <Link to="/register" style={{ color: 'var(--brand)', textDecoration: 'none', fontWeight: '900', borderBottom: '2px solid var(--brand)' }}>REGISTER NOW</Link>
        </p>
      </div>

      <style>{`
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default Login;
