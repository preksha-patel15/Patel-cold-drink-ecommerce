import React, { useState, useEffect } from 'react';
import { submitContactMessage } from '../services/api';
import { Send, CheckCircle2, AlertTriangle, Coffee } from 'lucide-react';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (success) {
            const timer = setTimeout(() => {
                setSuccess(false);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [success]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);
        setSuccess(false);

        // Simple validation
        if (!formData.name || !formData.name.trim()) {
            setError("Please enter your name.");
            setIsSubmitting(false);
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email || !formData.email.trim() || !emailRegex.test(formData.email)) {
            setError("Please enter a valid email.");
            setIsSubmitting(false);
            return;
        }

        if (!formData.message || !formData.message.trim()) {
            setError("Please enter your message.");
            setIsSubmitting(false);
            return;
        }

        try {
            await submitContactMessage(formData);
            setSuccess(true);
            setFormData({
                name: '',
                email: '',
                phone: '',
                message: ''
            });
        } catch (err) {
            console.error("Failed to post message to backend API.", err);
            setError(err.response?.data?.error || "Unable to reach the server. Please check if the Django backend is running at http://127.0.0.1:8000.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <section id="contact" className="contact">
            <div className="container">
                <div className="section-title">
                    <h2>Send Us a Message</h2>
                    <p>Any questions about custom catering, events, suggestions, or quick feedback? Get in touch!</p>
                </div>

                <div className="contact-layout">
                    {/* Left Side Visual Detail */}
                    <div className="contact-illustration">
                        <h3 style={{ fontSize: '2rem', color: 'var(--primary-pink)', marginBottom: '15px' }}>
                            We'd Love to Hear From You!
                        </h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '25px', maxWidth: '400px', margin: '0 auto 30px' }}>
                            Whether you want to order bulk ice cream for a party or just want to tell us about your experience, drop us details and we'll reply within 24 hours.
                        </p>

                        <div className="contact-svg-wrapper">
                            <svg viewBox="0 0 200 200" width="100%" height="200" fill="none">
                                {/* Decorative circles */}
                                <circle cx="100" cy="100" r="80" fill="#fdf0f4" />
                                <circle cx="100" cy="100" r="60" fill="#ffe2eb" />

                                {/* Ice cream sundae glass silhouette illustration */}
                                <path d="M70 60 C 70 30, 130 30, 130 60 L 120 120 L 80 120 Z" fill="var(--primary-pink)" opacity="0.85" />
                                <path d="M80 120 L 120 120 L 110 150 L 90 150 Z" fill="#cfd8dc" />
                                <path d="M70 150 L 130 150 L 120 160 L 80 160 Z" fill="#90a4ae" />

                                {/* Straw */}
                                <line x1="115" y1="45" x2="140" y2="20" stroke="#ffd54f" strokeWidth="5" strokeLinecap="round" />

                                {/* Cherry */}
                                <circle cx="100" cy="40" r="10" fill="#e53935" />
                                <path d="M100 30 Q 110 15 120 20" stroke="#e53935" strokeWidth="2" fill="none" />

                                {/* Chilled sparkles */}
                                <path d="M50 40 L 55 45 M45 45 L 53 43" stroke="var(--secondary-mint)" strokeWidth="2.5" strokeLinecap="round" />
                                <path d="M150 70 L 155 75 M145 75 L 153 73" stroke="var(--mango-gold)" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                        </div>
                    </div>

                    {/* Right Side Glassmorphism Form container */}
                    <div className="glass-card contact-form-container">
                        <h3 style={{ marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>Contact Form</h3>

                        {success && (
                            <div className="form-success-alert">
                                <CheckCircle2 inline="true" size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                Thank you! Your message has been sent successfully.
                            </div>
                        )}

                        {error && (
                            <div className="form-error-alert">
                                <AlertTriangle inline="true" size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="name">Your Name</label>
                                <input
                                    type="text"
                                    id="name"
                                    name="name"
                                    placeholder="Enter your name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">Email Address</label>
                                <input
                                    type="email"
                                    id="email"
                                    name="email"
                                    placeholder="Enter your email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone">Phone Number</label>
                                <input
                                    type="tel"
                                    id="phone"
                                    name="phone"
                                    placeholder="Enter your phone number (e.g. +91 98989 12345)"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="message">Message</label>
                                <textarea
                                    id="message"
                                    name="message"
                                    placeholder="How can we help you today?"
                                    value={formData.message}
                                    onChange={handleInputChange}
                                    className="form-control"
                                    required
                                ></textarea>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="btn btn-primary"
                                style={{ width: '100%', padding: '14px', borderRadius: '12px', marginTop: '10px' }}
                            >
                                {isSubmitting ? 'Sending Message...' : 'Send Message'}
                                <Send size={16} />
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Contact;
