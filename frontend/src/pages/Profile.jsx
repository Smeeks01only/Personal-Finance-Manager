import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { User, Shield, Save } from 'lucide-react';

const Profile = () => {
    const [profile, setProfile] = useState({
        username: '',
        email: '',
        first_name: '',
        last_name: ''
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await api.get('users/profile/');
                setProfile(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Failed to load profile", err);
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setProfile({
            ...profile,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: '', type: '' });
        try {
            const res = await api.put('users/profile/', profile);
            setProfile(res.data);
            setMessage({ text: 'Profile updated successfully!', type: 'success' });
            
            // Update local storage so Layout can pick up the new name
            if (res.data.first_name || res.data.username) {
                localStorage.setItem('username', res.data.first_name || res.data.username);
                window.dispatchEvent(new Event('storage'));
            }
        } catch (err) {
            console.error("Failed to update profile", err);
            setMessage({ text: 'Failed to update profile. Please try again.', type: 'danger' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="loading-container">
            <div className="spinner"></div>
            Loading profile...
        </div>
    );

    return (
        <div>
            <div className="page-header">
                <div className="page-header-text">
                    <h1>Profile Settings</h1>
                    <p>Manage your personal information and account settings.</p>
                </div>
            </div>

            <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignItems: 'start' }}>
                <div className="card">
                    <h3 style={{ margin: '0 0 1.5rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem' }}>
                        <User size={20} style={{ color: 'var(--accent-primary)' }} /> Personal Information
                    </h3>
                    
                    {message.text && (
                        <div style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', backgroundColor: `var(--${message.type}-bg)`, color: `var(--${message.type})`, fontSize: '0.875rem', fontWeight: 500 }}>
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div className="input-group">
                                <label className="input-label">First Name</label>
                                <input type="text" name="first_name" className="input-field" value={profile.first_name || ''} onChange={handleChange} placeholder="First Name" />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Last Name</label>
                                <input type="text" name="last_name" className="input-field" value={profile.last_name || ''} onChange={handleChange} placeholder="Last Name" />
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Email Address</label>
                            <input type="email" name="email" className="input-field" value={profile.email || ''} onChange={handleChange} placeholder="Email Address" />
                        </div>

                        <div className="input-group">
                            <label className="input-label">Username</label>
                            <input type="text" name="username" className="input-field" value={profile.username || ''} disabled style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-tertiary)', cursor: 'not-allowed' }} />
                            <small style={{ color: 'var(--text-tertiary)', marginTop: '-0.25rem', fontSize: '0.75rem' }}>Username cannot be changed.</small>
                        </div>

                        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? <><div className="spinner" style={{ width: 14, height: 14, borderWidth: 2, marginRight: 0, borderTopColor: 'var(--text-on-accent)', borderColor: 'var(--spinner-track)' }}></div> Saving...</> : <><Save size={18} /> Save Changes</>}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="tip-card" style={{ flexDirection: 'column', alignItems: 'flex-start', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
                    <div className="tip-icon" style={{ background: 'var(--info-bg)', color: 'var(--info)', width: 48, height: 48, borderRadius: '50%' }}>
                        <Shield size={24} />
                    </div>
                    <div className="tip-text" style={{ marginTop: '1.25rem', width: '100%' }}>
                        <h4 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Security First</h4>
                        <p style={{ margin: 0, lineHeight: '1.6', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            Your data is securely encrypted. We recommend using a strong, unique password for your account to ensure maximum security. Your personal information is never shared with third parties.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
