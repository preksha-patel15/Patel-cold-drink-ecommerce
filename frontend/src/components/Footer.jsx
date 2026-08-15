import React from 'react';
import { CupSoda, Phone, Mail, MapPin } from 'lucide-react';

const Footer = () => {
    const handleScrollTo = (e, targetId) => {
        e.preventDefault();
        const section = document.getElementById(targetId);
        if (section) {
            const offsetTop = section.offsetTop - 85;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    };

    return (
        <footer className="footer">
            <div className="container" style={{ padding: '0 0 40px 0' }}>
                <div className="footer-layout">
                    {/* Column 1: About */}
                    <div className="footer-about">
                        <h3>
                            Patel Cold Drink <span>& Ice Cream</span>
                        </h3>
                        <p style={{ marginTop: '10px' }}>
                            "Refreshing Moments, Delicious Memories!"
                        </p>
                        <p>
                            Your local destination since 1999 for chilling cold drinks, handcrafted traditional ice creams, and high-quality milkshakes.
                        </p>
                        <div className="footer-socials">
                            <a href="#facebook" className="social-link" aria-label="Facebook Link">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
                            </a>
                            <a href="#instagram" className="social-link" aria-label="Instagram Link">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
                            </a>
                            <a href="#twitter" className="social-link" aria-label="Twitter Link">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" /></svg>
                            </a>
                        </div>
                    </div>

                    {/* Column 2: Quick Links */}
                    <div className="footer-links">
                        <h4>Quick Links</h4>
                        <ul>
                            <li>
                                <a href="#home" onClick={(e) => handleScrollTo(e, 'home')}>Home</a>
                            </li>
                            <li>
                                <a href="#about" onClick={(e) => handleScrollTo(e, 'about')}>About Shop</a>
                            </li>
                            <li>
                                <a href="#specialities" onClick={(e) => handleScrollTo(e, 'specialities')}>Our Specialties</a>
                            </li>
                            <li>
                                <a href="#why-choose-us" onClick={(e) => handleScrollTo(e, 'why-choose-us')}>Why Choose Us</a>
                            </li>
                            <li>
                                <a href="#contact" onClick={(e) => handleScrollTo(e, 'contact')}>Contact Us</a>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Contact Info */}
                    <div className="footer-contact">
                        <h4>Contact Info</h4>
                        <ul>
                            <li>
                                <MapPin className="footer-contact-icon" size={16} />
                                <span>Opp. vijay sales, bopal-ghuma road, Ahemdabad - 380058</span>
                            </li>
                            <li>
                                <Phone className="footer-contact-icon" size={16} />
                                <span>+91 9824542985</span>
                            </li>
                            <li>
                                <Mail className="footer-contact-icon" size={16} />
                                <span>hello@patelcolddrink.com</span>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: Opening Hours */}
                    <div className="footer-hours">
                        <h4>Opening Hours</h4>
                        <p><strong>Mon - Sun:</strong></p>
                        <p>10:00 AM - 12:00 PM</p>
                        <p style={{ marginTop: '10px', fontSize: '0.85rem', color: '#ff7695' }}>
                            * Open on all Public Holidays
                        </p>
                    </div>
                </div>
            </div>

            {/* Copyright */}
            <div className="footer-bottom">
                <p>&copy; {new Date().getFullYear()} Patel Cold Drink & Ice Cream. All Rights Reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;
