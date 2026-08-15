import React from 'react';
import { MapPin, Phone, Mail, Clock, Navigation } from 'lucide-react';

const ShopInfo = () => {
    return (
        <section id="shop-info" className="shop-info container">
            <div className="section-title">
                <h2>Find Us & Opening Hours</h2>
                <p>Come drop by with your family and friends to experience chilled drinks and fresh gelatos.</p>
            </div>

            <div className="info-layout">
                {/* Info card details */}
                <div className="info-details">
                    <div>
                        <h3 className="info-brand">Patel Cold Drink & Ice Cream</h3>
                        <p className="info-tagline">"Refreshing Moments, Delicious Memories!"</p>
                    </div>

                    <div className="info-item">
                        <MapPin className="info-item-icon" size={24} />
                        <div className="info-item-text">
                            <h4>Shop Location</h4>
                            <p>Opposite vijay sales,Bopal-ghuma Road, Bopal-Ahemdabad, Gujarat, India - 380058</p>
                        </div>
                    </div>

                    <div className="info-item">
                        <Clock className="info-item-icon" size={24} />
                        <div className="info-item-text">
                            <h4>Opening Hours</h4>
                            <p>Monday - Sunday: 10:00 AM – 12:00 PM</p>
                        </div>
                    </div>

                    <div className="info-item">
                        <Phone className="info-item-icon" size={24} />
                        <div className="info-item-text">
                            <h4>Phone Number</h4>
                            <p>+91 98245 42985</p>
                        </div>
                    </div>

                    <div className="info-item">
                        <Mail className="info-item-icon" size={24} />
                        <div className="info-item-text">
                            <h4>Email Address</h4>
                            <p>hello@patelcolddrink.com</p>
                        </div>
                    </div>
                </div>

                {/* Dynamic Simulated Google Map */}
                <div className="map-placeholder">
                    <div className="map-background-drawing"></div>

                    <div className="map-pin-pulse">
                        <Navigation className="map-pin" size={30} fill="var(--primary-pink)" />
                    </div>

                    <div className="map-card">
                        <h4>Patel Cold Drink & Ice Cream</h4>
                        <p>Bopal's Favourite Scoop Spot!</p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ShopInfo;
