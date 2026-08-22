import React, { useState, useEffect } from 'react';
import { getShopLocation } from '../services/api';
import ShopMap from './ShopMap';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';

const ShopInfo = () => {
    const [shopLocation, setShopLocation] = useState(null);

    useEffect(() => {
        const fetchLocation = async () => {
            try {
                const data = await getShopLocation();
                setShopLocation(data);
            } catch (err) {
                console.error("Failed to load shop location on homepage", err);
            }
        };
        fetchLocation();
    }, []);

    const sName = shopLocation?.shop_name || "Patel Cold Drink & Ice Cream";
    const sAddress = shopLocation?.address || "Opposite Town Hall, MG Road";
    const sCity = shopLocation?.city || "Anand";
    const sState = shopLocation?.state || "Gujarat";
    const sPincode = shopLocation?.pincode || "388001";
    const lat = parseFloat(shopLocation?.latitude) || 22.307200;
    const lng = parseFloat(shopLocation?.longitude) || 73.181200;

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
                        <h3 className="info-brand">{sName}</h3>
                        <p className="info-tagline">"Refreshing Moments, Delicious Memories!"</p>
                    </div>

                    <div className="info-item">
                        <MapPin className="info-item-icon" size={24} />
                        <div className="info-item-text">
                            <h4>Shop Location</h4>
                            <p style={{ fontWeight: '600', color: 'var(--text-main)' }}>{sAddress}</p>
                            <p style={{ color: 'var(--text-muted)' }}>{sCity}, {sState}</p>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '10px' }}>{sPincode}</p>
                            <a
                                href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-primary"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', padding: '8px 16px', fontSize: '0.85rem' }}
                            >
                                📍 Open in Google Maps
                            </a>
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
                            <p>{shopLocation?.mobile_number || '+91 98245 42985'}</p>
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

                {/* Real interactive OpenStreetMap Leaflet Map */}
                <div style={{ flex: 1, minHeight: '350px', position: 'relative' }}>
                    <ShopMap
                        latitude={lat}
                        longitude={lng}
                        address={sAddress}
                        isEditable={false}
                    />
                </div>
            </div>
        </section>
    );
};

export default ShopInfo;
