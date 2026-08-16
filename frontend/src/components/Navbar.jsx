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
        // Listen to custom dispatcher storage events
        window.addEventListener('storage', handleStorageChange);

        // Also run a periodic check to avoid sync delay
        const interval = setInterval(handleStorageChange, 500);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            clearInterval(interval);
        };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 40) {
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
        const savedTheme = localStorage.getItem('appTheme') || 'light';
        localStorage.clear();
        localStorage.setItem('appTheme', savedTheme); // preserve select theme

        setToken(null);
        setRole(null);

        // Dispatch event for other listeners
        window.dispatchEvent(new Event('storage'));
        navigate('/');
    };

    const getDashboardPath = () => {
        return role === 'SHOPKEEPER' ? '/shopkeeper/dashboard' : '/customer/dashboard';
    };

    return (
        <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
            <div className="nav-container">
                <Link to="/" className="nav-brand" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CupSoda className="nav-logo-icon" size={30} strokeWidth={2.5} />
                    <span>Patel Cold Drink <span style={{ opacity: 0.8, fontWeight: 300 }}>& Ice Cream</span></span>
                </Link>

                <ul className={`nav-menu ${isMobileMenuOpen ? 'active' : ''}`}>
                    {/* IF NOT LOGGED IN LIST PUBLIC LINKS */}
                    {!token ? (
                        <>
                            <li className="nav-item">
                                <a href="#home" onClick={(e) => handleLinkClick(e, 'home')}>Home</a>
                            </li>
                            <li className="nav-item">
                                <a href="#about" onClick={(e) => handleLinkClick(e, 'about')}>About</a>
                            </li>
                            <li className="nav-item">
                                <a href="#specialities" onClick={(e) => handleLinkClick(e, 'specialities')}>Menu</a>
                            </li>
                            <li className="nav-item">
                                <a href="#shop-info" onClick={(e) => handleLinkClick(e, 'shop-info')}>Shop Location</a>
                            </li>
                            <li className="nav-item">
                                <a href="#why-choose-us" onClick={(e) => handleLinkClick(e, 'why-choose-us')}>Offers</a>
                            </li>
                            <li className="nav-item">
                                <Link to="/login" className="nav-login-link" onClick={() => setIsMobileMenuOpen(false)}>
                                    Login
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link to="/register" className="nav-register-btn" onClick={() => setIsMobileMenuOpen(false)}>
                                    Register
                                </Link>
                            </li>
                        </>
                    ) : (
                        /* IF LOGGED IN ONLY SHOW DASHBOARD AND LOGOUT */
                        <>
                            <li className="nav-item">
                                <Link
                                    to={getDashboardPath()}
                                    className="nav-dashboard-btn"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                >
                                    <LayoutDashboard size={16} />
                                    <span>Dashboard</span>
                                </Link>
                            </li>
                            <li className="nav-item">
                                <button
                                    onClick={handleLogout}
                                    className="nav-logout-btn"
                                >
                                    <LogOut size={16} />
                                    <span>Logout</span>
                                </button>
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
