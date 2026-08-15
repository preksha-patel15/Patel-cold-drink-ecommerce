import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { CupSoda, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Session states
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [role, setRole] = useState(localStorage.getItem('role'));

    // Check for changes in localStorage
    useEffect(() => {
        const handleStorageChange = () => {
            setToken(localStorage.getItem('token'));
            setRole(localStorage.getItem('role'));
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const handleLinkClick = (e, targetId) => {
        e.preventDefault();
        setIsMobileMenuOpen(false);

        if (location.pathname !== '/') {
            // Redirect to home with hash
            navigate(`/#${targetId}`);
        } else {
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        }
    };

    const handleLogout = () => {
        setIsMobileMenuOpen(false);
        localStorage.clear();
        setToken(null);
        setRole(null);
        window.dispatchEvent(new Event('storage'));
        navigate('/login');
    };

    // Dashboard path resolution
    const getDashboardPath = () => {
        return role === 'SHOPKEEPER' ? '/shopkeeper/dashboard' : '/customer/dashboard';
    };

    return (
        <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
            <div className="nav-container">
                <Link to="/" className="nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
                    <CupSoda className="nav-logo-icon" size={32} strokeWidth={2.5} />
                    <span>Patel Cold Drink <span style={{ color: 'var(--text-muted)' }}>& Ice Cream</span></span>
                </Link>

                <ul className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>
                    <li className="nav-item">
                        <a href="#home" onClick={(e) => handleLinkClick(e, 'home')}>Home</a>
                    </li>
                    <li className="nav-item">
                        <a href="#about" onClick={(e) => handleLinkClick(e, 'about')}>About</a>
                    </li>
                    <li className="nav-item">
                        <a href="#specialities" onClick={(e) => handleLinkClick(e, 'specialities')}>Specialities</a>
                    </li>
                    <li className="nav-item">
                        <a href="#why-choose-us" onClick={(e) => handleLinkClick(e, 'why-choose-us')}>Why Choose Us</a>
                    </li>
                    <li className="nav-item">
                        <a href="#shop-info" onClick={(e) => handleLinkClick(e, 'shop-info')}>Menu & Hours</a>
                    </li>
                    <li className="nav-item">
                        <a href="#contact" onClick={(e) => handleLinkClick(e, 'contact')}>Contact</a>
                    </li>

                    {/* AUTH ACTIONS */}
                    {token ? (
                        <>
                            <li className="nav-item nav-auth-item">
                                <Link
                                    to={getDashboardPath()}
                                    className="nav-dashboard-btn"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: 'var(--primary-pink)',
                                        color: 'white',
                                        padding: '8px 16px',
                                        borderRadius: '25px',
                                        textDecoration: 'none',
                                        fontWeight: 600,
                                        fontSize: '0.9rem'
                                    }}
                                >
                                    <LayoutDashboard size={16} />
                                    Dashboard
                                </Link>
                            </li>
                            <li className="nav-item nav-auth-item">
                                <button
                                    onClick={handleLogout}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: 'transparent',
                                        color: 'red',
                                        border: '1px solid rgba(255, 0, 0, 0.2)',
                                        padding: '8px 16px',
                                        borderRadius: '25px',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem',
                                        fontWeight: 600
                                    }}
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            </li>
                        </>
                    ) : (
                        <>
                            <li className="nav-item nav-auth-item">
                                <Link
                                    to="/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    style={{
                                        color: 'var(--text-main)',
                                        textDecoration: 'none',
                                        fontWeight: 600
                                    }}
                                >
                                    Login
                                </Link>
                            </li>
                            <li className="nav-item nav-auth-item">
                                <Link
                                    to="/register"
                                    className="nav-register-btn"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    style={{
                                        background: 'var(--primary-pink)',
                                        color: 'white',
                                        padding: '8px 16px',
                                        borderRadius: '25px',
                                        textDecoration: 'none',
                                        fontWeight: 600
                                    }}
                                >
                                    Register
                                </Link>
                            </li>
                        </>
                    )}
                </ul>

                <button className="nav-toggle" onClick={toggleMobileMenu} aria-label="Toggle Navigation MENU">
                    {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
                </button>
            </div>
        </nav>
    );
};

export default Navbar;
