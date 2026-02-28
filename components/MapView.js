'use client';

import { useEffect, useRef } from 'react';

const RISK_COLORS = {
    Critical: '#ef4444',
    High: '#f59e0b',
    Medium: '#3b82f6',
    Low: '#10b981',
};

export default function MapView({ districts = [] }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);

    useEffect(() => {
        if (typeof window === 'undefined' || !mapRef.current) return;

        // Dynamic import for leaflet
        const initMap = async () => {
            const L = (await import('leaflet')).default;
            await import('leaflet/dist/leaflet.css');

            // If map already exists, remove it
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
            }

            const map = L.map(mapRef.current, {
                zoomControl: true,
                scrollWheelZoom: true,
            }).setView([39.5, -98.0], 4);

            L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
                subdomains: 'abcd',
                maxZoom: 19,
            }).addTo(map);

            // Add markers for districts
            districts.forEach((d) => {
                if (!d.lat || !d.lng) return;

                const color = RISK_COLORS[d.riskTier] || '#6b7280';
                const radius = d.riskTier === 'Critical' ? 7 : d.riskTier === 'High' ? 6 : 5;

                const marker = L.circleMarker([d.lat, d.lng], {
                    color: color,
                    fillColor: color,
                    fillOpacity: 0.7,
                    radius: radius,
                    weight: 1.5,
                }).addTo(map);

                marker.bindPopup(`
          <div style="font-family: 'Inter', sans-serif; min-width: 200px;">
            <strong style="font-size: 13px;">${d.name}</strong><br/>
            <span style="color: #666; font-size: 11px;">${d.stateName || d.state} • ${d.locale}</span>
            <hr style="margin: 6px 0; border: none; border-top: 1px solid #eee;" />
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="font-size: 12px; color: #666;">Risk Score</span>
              <strong style="color: ${color}; font-size: 12px;">${d.riskScore}/100 (${d.riskTier})</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="font-size: 12px; color: #666;">Funding</span>
              <span style="font-size: 12px;">$${d.fundingPerPupil?.toLocaleString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span style="font-size: 12px; color: #666;">Graduation</span>
              <span style="font-size: 12px;">${d.graduationRate}%</span>
            </div>
            <a href="/district/${d.id}" style="display: block; text-align: center; margin-top: 8px; padding: 4px 8px; background: #06d6a0; color: #0a0e1a; border-radius: 4px; text-decoration: none; font-size: 11px; font-weight: 600;">
              View Details →
            </a>
          </div>
        `);
            });

            mapInstanceRef.current = map;
        };

        initMap();

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };
    }, [districts]);

    return (
        <div ref={mapRef} style={{ width: '100%', height: '100%', minHeight: '500px', background: '#0a0e1a' }} />
    );
}

//coded by ritik raj