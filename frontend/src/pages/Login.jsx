import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Mail, Lock, AlertCircle, Sparkles } from 'lucide-react';

const Login = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [error, setError] = useState('');

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError('');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [error]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.email.trim() || !formData.password) {
            setError("Please fill out all fields.");
            return;
        }

        setLoading(true);

        try {
            const data = await loginUser({
                username: formData.email, // can pass email as username in backend LoginView
                password: formData.password
            });

            // Save auth details to local storage
            localStorage.setItem('token', data.token);
            localStorage.setItem('user_id', data.user_id);
            localStorage.setItem('username', data.username);
            localStorage.setItem('email', data.email);
            localStorage.setItem('role', data.role);
            localStorage.setItem('full_name', data.full_name || '');

            // Dispatch custom storage event to update Navbar state
            window.dispatchEvent(new Event('storage'));

            // Redirect based on User Role
            if (data.role === 'SHOPKEEPER') {
                navigate('/shopkeeper/dashboard');
            } else {
                navigate('/customer/dashboard');
            }
        } catch (err) {
            console.error(err);
            if (err.response && err.response.data) {
                setError(err.response.data.error || "Login failed. Please verify credentials.");
            } else {
                setError("Network error. Please verify the Django backend is executing on http://127.0.0.1:8000.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 20px 60px' }}>
                <div className="glass-card" style={{ width: '100%', maxWidth: '440px', padding: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '15px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '50px', height: '50px', borderRadius: '50%', background: 'rgba(255, 87, 127, 0.1)', color: 'var(--primary-pink)' }}>
                            <Sparkles size={24} />
                        </div>
                    </div>

                    <h2 style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '10px', color: 'var(--text-main)' }}>
                        Welcome Back!
                    </h2>
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '30px' }}>
                        Login to your Patel Cold Drink account
                    </p>

                    {error && (
                        <div className="form-error-alert" style={{ marginBottom: '20px' }}>
                            <AlertCircle size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label htmlFor="email" style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-muted)' }} />
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="name@email.com"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    style={{ paddingLeft: '40px' }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '30px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <label htmlFor="password" style={{ fontWeight: 600 }}>Password</label>
                            </div>
                            <div style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-muted)' }} />
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    style={{ paddingLeft: '40px' }}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '1rem' }}
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>

                    <p style={{ marginTop: '25px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        New to Patel Cold Drink?{' '}
                        <Link to="/register" style={{ color: 'var(--primary-pink)', fontWeight: 600, textDecoration: 'none' }}>
                            Create Account
                        </Link>
                    </p>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Login;
