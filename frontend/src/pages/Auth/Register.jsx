import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Wallet } from 'lucide-react';
import api from '../../services/api';

const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('users/register/', { username, email, password });
            navigate('/login');
        } catch (err) {
            const errorMsg = err.response?.data 
                ? Object.values(err.response.data).flat().join(', ')
                : 'Registration failed. Please try again.';
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: 'var(--bg-primary)' }}>
            <div style={{ width: '100%', maxWidth: '420px', padding: '0 1.5rem' }}>
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-lg)', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                        <Wallet size={28} color="white" />
                    </div>
                    <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.5rem' }}>Create Account</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Start managing your finances today</p>
                </div>

                <div className="card" style={{ padding: '2rem' }}>
                    {error && <p style={{ color: 'var(--danger)', textAlign: 'center', fontSize: '0.85rem', marginBottom: '1rem', padding: '0.5rem', background: 'var(--danger-bg)', borderRadius: 'var(--radius-md)' }}>{error}</p>}
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label className="input-label">Username</label>
                            <input className="input-field" type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Choose a username" required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Email</label>
                            <input className="input-field" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Password</label>
                            <div style={{ position: 'relative', display: 'flex' }}>
                                <input 
                                    className="input-field" 
                                    style={{ width: '100%', paddingRight: '2.5rem' }}
                                    type={showPassword ? "text" : "password"} 
                                    value={password} 
                                    onChange={e => setPassword(e.target.value)} 
                                    placeholder="Create a password"
                                    required 
                                />
                                <button 
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    style={{ position: 'absolute', right: '0.5rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }} disabled={loading}>
                            {loading && <div className="spinner"></div>}
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    </form>
                    <p style={{ textAlign: 'center', marginTop: '1.5rem', marginBottom: 0, color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                        Already have an account? <Link to="/login">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
