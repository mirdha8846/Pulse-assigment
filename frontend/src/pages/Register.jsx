import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, ArrowRight, Loader2, UserPlus2 } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        organizationName: '',
        role: 'Viewer'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await register(formData.username, formData.email, formData.password, formData.organizationName, formData.role);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Media registration failure');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fafafa' }}>
            <div className="p-card animate-entrance" style={{ maxWidth: '540px', width: '100%', padding: '4rem', paddingBottom: '3.5rem', backgroundColor: '#ffffff', borderRadius: '32px' }}>
                <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
                    <h1 className="font-black" style={{ fontSize: '2.25rem', letterSpacing: '-0.075em', color: 'var(--foreground)' }}>CREATE ACCOUNT</h1>
                    <p className="text-slate font-bold text-xs uppercase letter-spacing-0.05em">Administrative Access Protocol</p>
                </div>

                {error && (
                    <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', color: 'var(--error)', padding: '1rem', borderRadius: '12px', marginBottom: '2rem', fontSize: '0.8125rem', fontWeight: '800', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
                        <div>
                            <label className="text-xs font-black text-slate" style={{ display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Username</label>
                            <input type="text" name="username" className="p-input" placeholder="johndoe_12" onChange={handleChange} required />
                        </div>
                        <div>
                            <label className="text-xs font-black text-slate" style={{ display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Organization</label>
                            <input type="text" name="organizationName" className="p-input" placeholder="nexus_corp" onChange={handleChange} required />
                        </div>
                    </div>
                    
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="text-xs font-black text-slate" style={{ display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Corporate Email</label>
                        <input type="email" name="email" className="p-input" placeholder="john@nexus.com" onChange={handleChange} required />
                    </div>
                    
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="text-xs font-black text-slate" style={{ display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Secure Key</label>
                        <input type="password" name="password" className="p-input" placeholder="••••••••" onChange={handleChange} required />
                    </div>
                    
                    <div style={{ marginBottom: '3rem' }}>
                        <label className="text-xs font-black text-slate" style={{ display: 'block', marginBottom: '0.5rem', textTransform: 'uppercase' }}>Access Tier</label>
                        <select name="role" className="v-input" style={{ appearance: 'none', cursor: 'pointer', fontWeight: '700' }} onChange={handleChange}>
                            <option value="Viewer">Viewer (Read-Only)</option>
                            <option value="Editor">Editor (Upload & Manage)</option>
                            <option value="Admin">Admin (Full Control)</option>
                        </select>
                    </div>

                    <button type="submit" disabled={loading} className="p-button p-button-brand" style={{ width: '100%', height: '3.75rem', fontSize: '1rem' }}>
                        {loading ? <Loader2 size={18} className="animate-spin" /> : "COMPLETE REGISTRATION"}
                        {!loading && <UserPlus2 size={20} />}
                    </button>
                </form>

                <p style={{ marginTop: '3.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.875rem', fontWeight: '800' }}>
                    EXISTING ASSOCIATE? <Link to="/login" style={{ color: 'var(--brand)', textDecoration: 'none', fontWeight: '900', borderBottom: '2px solid var(--brand)' }}>ACCESS VAULT</Link>
                </p>
            </div>
            
            <style>{`
                .animate-spin { animation: spin 1s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                .v-input {
                   background-color: #ffffff;
                   border: 1px solid var(--border);
                   border-radius: 12px;
                   padding: 0.875rem 1.125rem;
                   font-size: 1rem;
                   color: var(--foreground);
                   width: 100%;
                   transition: all 0.2s;
                }
            `}</style>
        </div>
    );
};

export default Register;
