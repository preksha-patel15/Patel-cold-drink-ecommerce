import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { User, Mail, Lock, Check, AlertCircle } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirm_password: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError('');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => {
                setSuccess(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [success]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');

        // Validations
        if (!formData.name.trim()) return setError("Name is required.");
        if (!formData.email.trim()) return setError("Email is required.");
        if (!formData.password) return setError("Password is required.");
        if (formData.password.length < 6) return setError("Password must be at least 6 characters long.");
        if (formData.password !== formData.confirm_password) return setError("Passwords do not match.");

        setLoading(true);

        try {
            await registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                confirm_password: formData.confirm_password
            });

            setSuccess(true);
            setFormData({ name: '', email: '', password: '', confirm_password: '' });
            setTimeout(() => {
                navigate('/login');
            }, 2500);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.data) {
                // Parse error dict if returned
                const errors = err.response.data;
                if (typeof errors === 'string') setError(errors);
                else if (errors.error) setError(errors.error);
                else if (errors.confirm_password) setError(errors.confirm_password[0]);
                else if (errors.email) setError(errors.email[0]);
                else setError("Registration failed. Please check inputs.");
            } else {
                setError("Network error. Please make sure the Django server is running.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 20px 60px' }}>
                <div className="glass-card" style={{ width: '100%', maxWidth: '480px', padding: '40px' }}>
                    <h2 style={{ fontSize: '2rem', textAlign: 'center', marginBottom: '10px', color: 'var(--text-main)' }}>
                        Create Account
                    </h2>
                    <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '30px' }}>
                        Register to start ordering drinks & ice creams!
                    </p>

                    {error && (
                        <div className="form-error-alert" style={{ marginBottom: '20px' }}>
                            <AlertCircle size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="form-success-alert" style={{ marginBottom: '20px' }}>
                            <Check size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                            Registration successful! Redirecting to login...
                        </div>
                    )}

                    <form onSubmit={handleRegister}>
                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label htmlFor="name" style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>Name</label>
                            <div style={{ position: 'relative' }}>
                                <User size={18} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-muted)' }} />
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="Your Full Name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    style={{ paddingLeft: '40px' }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label htmlFor="email" style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>Email Address</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={18} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-muted)' }} />
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="email@example.com"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    style={{ paddingLeft: '40px' }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label htmlFor="password" style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-muted)' }} />
                                <input
                                    type="password"
                                    id="password"
                                    name="password"
                                    placeholder="Min 6 characters"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    style={{ paddingLeft: '40px' }}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '30px' }}>
                            <label htmlFor="confirm_password" style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>Confirm Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={18} style={{ position: 'absolute', left: '12px', top: '15px', color: 'var(--text-muted)' }} />
                                <input
                                    type="password"
                                    id="confirm_password"
                                    name="confirm_password"
                                    placeholder="Confirm password"
                                    value={formData.confirm_password}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    style={{ paddingLeft: '40px' }}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || success}
                            className="btn btn-primary"
                            style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '1rem' }}
                        >
                            {loading ? 'Creating Account...' : 'Register'}
                        </button>
                    </form>

                    <p style={{ marginTop: '25px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: 'var(--primary-pink)', fontWeight: 600, textDecoration: 'none' }}>
                            Login here
                        </Link>
                    </p>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Register;
