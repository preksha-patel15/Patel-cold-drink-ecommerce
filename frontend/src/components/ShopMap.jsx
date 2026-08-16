import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ShopMap = ({ latitude, longitude, address, isEditable, onLocationChange }) => {
    const mapContainerRef = useRef(null);
    const mapInstanceRef = useRef(null);
    const markerInstanceRef = useRef(null);

    // Initial position
    const lat = parseFloat(latitude) || 22.3072;
    const lng = parseFloat(longitude) || 73.1812;

    useEffect(() => {
        if (!mapContainerRef.current) return;

        // Initialize map instance if not already initialized
        if (!mapInstanceRef.current) {
            mapInstanceRef.current = L.map(mapContainerRef.current, {
                zoomControl: true,
                scrollWheelZoom: true
            }).setView([lat, lng], 15);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(mapInstanceRef.current);

            // Fix default icon asset pathing bugs in dev/prod builds of Vite/Rollup
            delete L.Icon.Default.prototype._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
                iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
            });

            // Set up marker icon
            markerInstanceRef.current = L.marker([lat, lng], {
                draggable: !!isEditable
            }).addTo(mapInstanceRef.current);

            if (isEditable && onLocationChange) {
                // Pin drag event
                markerInstanceRef.current.on('dragend', () => {
                    const position = markerInstanceRef.current.getLatLng();
                    onLocationChange(position.lat, position.lng);
                });

                // Map click event to shift pin
                mapInstanceRef.current.on('click', (e) => {
                    const { lat, lng } = e.latlng;
                    markerInstanceRef.current.setLatLng([lat, lng]);
                    onLocationChange(lat, lng);
                });
            }
        }

        // Clean up on unmount
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
                markerInstanceRef.current = null;
            }
        };
    }, []);

    // Monitor coordinates changing externally
    useEffect(() => {
        if (mapInstanceRef.current && markerInstanceRef.current) {
            const currentLat = parseFloat(latitude);
            const currentLng = parseFloat(longitude);
            if (!isNaN(currentLat) && !isNaN(currentLng)) {
                const currentPos = markerInstanceRef.current.getLatLng();
                if (Math.abs(currentPos.lat - currentLat) > 0.0001 || Math.abs(currentPos.lng - currentLng) > 0.0001) {
                    mapInstanceRef.current.setView([currentLat, currentLng], 15);
                    markerInstanceRef.current.setLatLng([currentLat, currentLng]);
                }
            }
        }
    }, [latitude, longitude]);

    return (
        <div
            ref={mapContainerRef}
            className="leaflet-map-element"
            style={{
                height: '350px',
                width: '100%',
                borderRadius: '16px',
                border: '1.5px solid var(--border-light)',
                zIndex: 1
            }}
        />
    );
};

export default ShopMap;
