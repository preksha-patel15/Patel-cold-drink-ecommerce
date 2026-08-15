import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole }) => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) {
        // If not authenticated, redirect to Login
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && role !== requiredRole) {
        // Role mismatch - Deny access
        return (
            <div className="access-denied-container" style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                fontFamily: 'var(--font-body)',
                textAlign: 'center',
                padding: '20px',
                backgroundColor: 'var(--bg-card)'
            }}>
                <h1 style={{ color: 'var(--primary-pink)', marginBottom: '15px' }}>Access Denied</h1>
                <p style={{ color: 'var(--text-main)', marginBottom: '25px', maxWidth: '500px' }}>
                    You do not have permission to access this section.
                    Please return to your dashboard or log in with a qualified account.
                </p>
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        if (role === 'CUSTOMER') window.location.href = '/customer/dashboard';
                        else if (role === 'SHOPKEEPER') window.location.href = '/shopkeeper/dashboard';
                        else window.location.href = '/login';
                    }}
                >
                    Go to Dashboard
                </button>
            </div>
        );
    }

    return children;
};

export default ProtectedRoute;
