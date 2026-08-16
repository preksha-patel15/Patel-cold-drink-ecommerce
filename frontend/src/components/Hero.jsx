import React from 'react';
import { Sparkles, ArrowRight, Phone } from 'lucide-react';

const Hero = () => {
    const scrollToSection = (id) => {
        const targetElement = document.getElementById(id);
        if (targetElement) {
            const offsetTop = targetElement.offsetTop - 80;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    };

    return (
        <section id="home" className="hero">
            {/* Decorative Floating Drinks & Ice Creams */}
            <div className="floating-element float-1">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ff577f" strokeWidth="2">
                    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginLeft: '5px' }}>Soda Pop</span>
            </div>

            <div className="floating-element float-2">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#2cca9b" strokeWidth="2">
                    <path d="M12 22a7 7 0 0 0 7-7c0-2-3-6-7-11-4 5-7 9-7 11a7 7 0 0 0 7 7z" />
                </svg>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginLeft: '5px' }}>Fresh Mint</span>
            </div>

            <div className="floating-element float-3">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ffbe3c" strokeWidth="2">
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginLeft: '5px' }}>Ice cream</span>
            </div>

            <div className="floating-element float-4">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#3a96ff" strokeWidth="2">
                    <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                    <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                    <path d="M6 1v3M10 1v3M14 1v3" />
                </svg>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)', marginLeft: '5px' }}>Milkshakes</span>
            </div>

            {/* Left Side: Woman enjoying a Mocktail */}
            <div className="hero-side-illustration hero-left">
                <div className="avatar-container">
                    <div className="avatar-graphic">
                        {/* Background design */}
                        <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
                            <circle cx="140" cy="190" r="100" fill="url(#womanBgGrad)" opacity="0.8" />
                            <defs>
                                <linearGradient id="womanBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#ffdcdb" />
                                    <stop offset="100%" stopColor="#ffe9d1" />
                                </linearGradient>
                            </defs>
                        </svg>

                        {/* Woman Vector Portrait representation */}
                        <svg viewBox="0 0 200 280" width="100%" height="100%" style={{ zIndex: 10, position: 'relative' }}>
                            {/* Hair Back */}
                            <path d="M50 140 C 30 180, 40 240, 60 270 L 140 270 C 160 240, 170 180, 150 140 Z" fill="#3D2317" />
                            {/* Face & Ears */}
                            <circle cx="100" cy="140" r="48" fill="#FAD1C0" />
                            <circle cx="50" cy="144" r="8" fill="#FAD1C0" />
                            <circle cx="150" cy="144" r="8" fill="#FAD1C0" />
                            {/* Hair Front / Bangs */}
                            <path d="M52 140 C 45 100, 155 100, 148 140 C 135 110, 65 110, 52 140 Z" fill="#4E2E20" />
                            <path d="M50 120 C 65 95, 135 95, 150 120 C 150 60, 50 60, 50 120 Z" fill="#3D2317" />
                            {/* Eyes with Long Lashes (closed happy smile) */}
                            <path d="M72 138 Q 80 144 88 138" stroke="#3D2317" strokeWidth="3" fill="none" strokeLinecap="round" />
                            <path d="M112 138 Q 120 144 128 138" stroke="#3D2317" strokeWidth="3" fill="none" strokeLinecap="round" />
                            {/* Blush */}
                            <circle cx="68" cy="148" r="6" fill="#FF8E9F" opacity="0.6" />
                            <circle cx="132" cy="148" r="6" fill="#FF8E9F" opacity="0.6" />
                            {/* Cute smile */}
                            <path d="M92 158 Q 100 166 108 158" stroke="#D15065" strokeWidth="3.5" fill="none" strokeLinecap="round" />

                            {/* Sunglasses */}
                            <path d="M60 132 C 60 122, 90 122, 92 132 C 92 142, 60 142, 60 132 Z" fill="#ff577f" opacity="0.9" />
                            <path d="M108 132 C 108 122, 138 122, 140 132 C 140 142, 108 142, 108 132 Z" fill="#ff577f" opacity="0.9" />
                            <line x1="92" y1="130" x2="108" y2="130" stroke="#ff577f" strokeWidth="3.5" />

                            {/* Neck */}
                            <rect x="91" y="174" width="18" height="24" fill="#F5C0AD" rx="3" />
                            {/* Dress / Body */}
                            <path d="M60 195 C 45 220, 40 280, 40 280 L 160 280 C 160 280, 155 220, 140 195 Z" fill="#FF577F" />
                            <path d="M92 195 L 100 215 L 108 195 Z" fill="#F5C0AD" /> {/* Sweetheart neckline */}

                            {/* Sparkling Drink in Hand */}
                            <path d="M110 212 L 142 212 L 138 275 C 137 278, 134 280, 131 280 L 121 280 C 118 280, 115 278, 114 275 Z" fill="#E0F7FA" opacity="0.85" />
                            <path d="M112 215 L 140 215 L 136 260 L 116 260 Z" fill="#FF5252" opacity="0.85" /> {/* Drink Liquid */}
                            <line x1="126" y1="195" x2="126" y2="245" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" /> {/* Straw */}
                            <circle cx="132" cy="225" r="4" fill="#2ECC71" /> {/* lime wheel */}
                            <circle cx="120" cy="230" r="3" fill="#FFE082" /> {/* lemon wedge */}
                        </svg>
                    </div>
                </div>
            </div>

            {/* Center: Branding & Catchy actions */}
            <div className="hero-center">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 16px', background: 'rgba(255, 87, 127, 0.1)', color: 'var(--primary-pink)', borderRadius: '30px', fontSize: '0.85rem', fontWeight: 600, marginBottom: '15px' }}>
                    <Sparkles size={16} /> Welcome to Sweet Paradise
                </div>
                <div>
                    <div className="soda-pop-brand-tag" style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '1.15rem',
                        fontWeight: '800',
                        color: 'var(--primary-pink)',
                        letterSpacing: '5px',
                        textTransform: 'uppercase',
                        marginBottom: '15px',
                        background: 'rgba(211, 123, 140, 0.12)',
                        padding: '6px 20px',
                        borderRadius: '25px',
                        display: 'inline-block',
                        border: '1.5px solid var(--primary-pink)',
                        textShadow: '0 1px 2px rgba(0, 0, 0, 0.15)',
                        boxShadow: 'var(--shadow-sm)',
                        lineHeight: '1'
                    }}>
                        🍹 SODA POP 🍹
                    </div>
                </div>
                <h1>PATEL COLD DRINK <br /> & ICE CREAM</h1>
                <p className="hero-tagline">"Refreshing Moments, Delicious Memories!"</p>

                <div className="hero-buttons">
                    <button className="btn btn-primary" onClick={() => scrollToSection('specialities')}>
                        Explore Our Menu <ArrowRight size={18} />
                    </button>
                    <button className="btn btn-secondary" onClick={() => scrollToSection('contact')}>
                        Contact Us <Phone size={18} />
                    </button>
                </div>
            </div>

            {/* Right Side: Man enjoying an Ice Cream */}
            <div className="hero-side-illustration hero-right">
                <div className="avatar-container">
                    <div className="avatar-graphic">
                        {/* Background design */}
                        <svg width="100%" height="100%" style={{ position: 'absolute', top: 0, left: 0 }}>
                            <circle cx="140" cy="190" r="100" fill="url(#manBgGrad)" opacity="0.8" />
                            <defs>
                                <linearGradient id="manBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#d2f2fe" />
                                    <stop offset="100%" stopColor="#e4ffd2" />
                                </linearGradient>
                            </defs>
                        </svg>

                        {/* Man Vector Portrait representation */}
                        <svg viewBox="0 0 200 280" width="100%" height="100%" style={{ zIndex: 10, position: 'relative' }}>
                            {/* Hair Back */}
                            <path d="M55 130 C 55 90, 145 90, 145 130 Z" fill="#2E1C18" />
                            {/* Face & Ears */}
                            <circle cx="100" cy="142" r="46" fill="#FCD3B6" />
                            <circle cx="52" cy="146" r="8" fill="#FCD3B6" />
                            <circle cx="148" cy="146" r="8" fill="#FCD3B6" />

                            {/* Spiky Cool Hair Front */}
                            <path d="M50 125 Q 70 100 85 105 Q 100 95 115 105 Q 130 100 150 125 C 135 115, 65 115, 50 125 Z" fill="#2E1C18" />

                            {/* Eyes (happy winking/sleeping curve) */}
                            <path d="M74 139 Q 82 143 90 139" stroke="#2E1C18" strokeWidth="3" fill="none" strokeLinecap="round" />
                            {/* Wink Eye */}
                            <path d="M110 139 L 126 139" stroke="#2E1C18" strokeWidth="3.5" strokeLinecap="round" />

                            {/* Cute smile */}
                            <path d="M88 160 Q 100 174 112 160" fill="none" stroke="#2E1C18" strokeWidth="3" strokeLinecap="round" />
                            <path d="M88 160 C 88 160, 100 180, 112 160 Z" fill="#D84315" /> {/* open mouth smile */}

                            {/* Neck */}
                            <rect x="91" y="176" width="18" height="24" fill="#E8B095" rx="3" />
                            {/* Body / Trendy jacket */}
                            <path d="M60 198 C 45 224, 40 280, 40 280 L 160 280 C 160 280, 155 224, 140 198 Z" fill="#3A96FF" />
                            <path d="M82 198 L 100 240 L 118 198 Z" fill="#FCD3B6" /> {/* V neck */}
                            <path d="M96 230 L 104 230" stroke="#FFFFFF" strokeWidth="2.5" />

                            {/* Ice Cream Waffle Cone in hand */}
                            <polygon points="120,225 136,225 128,260" fill="#D7CCC8" stroke="#8D6E63" strokeWidth="1" /> {/* Cone */}
                            <path d="M128,260 L 128,225" stroke="#8D6E63" strokeWidth="0.8" />
                            <path d="M122,243 L 134,243" stroke="#8D6E63" strokeWidth="0.8" />

                            {/* Ice cream double scoop */}
                            <circle cx="128" cy="220" r="11" fill="#FF8A80" /> {/* Strawberry scoop */}
                            <circle cx="128" cy="208" r="9" fill="#8D6E63" /> {/* Chocolate scoop */}
                            <path d="M124 200 C 127 195, 129 195, 132 200 Z" fill="#FF1744" /> {/* Cherry on top */}

                        </svg>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
