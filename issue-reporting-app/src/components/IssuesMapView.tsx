import { useEffect, useRef } from 'react';
import { IssueLocation } from '../types';

interface IssuesMapViewProps {
  locations: IssueLocation[];
  colorBy?: 'status' | 'category';
}

const STATUS_COLORS: Record<string, string> = {
  Pending: '#F59E0B',
  Assigned: '#8B5CF6',
  InProgress: '#3B82F6',
  Resolved: '#10B981',
  Rejected: '#EF4444',
};

const CATEGORY_COLORS: Record<string, string> = {
  Road: '#3B82F6',
  Trash: '#84CC16',
  Water: '#06B6D4',
  Streetlight: '#F59E0B',
  Other: '#6B7280',
};

const IssuesMapView: React.FC<IssuesMapViewProps> = ({ locations, colorBy = 'status' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);

  useEffect(() => {
    if (!window.google || !mapRef.current) return;
    if (googleMapRef.current) return;

    googleMapRef.current = new window.google.maps.Map(mapRef.current, {
      center: { lat: 7.8731, lng: 80.7718 },
      zoom: 8,
    });
    infoWindowRef.current = new window.google.maps.InfoWindow();
  }, []);

  useEffect(() => {
    const map = googleMapRef.current;
    if (!map || !window.google) return;

    markersRef.current.forEach(m => m.setMap(null));
    markersRef.current = [];

    if (locations.length === 0) return;

    const palette = colorBy === 'category' ? CATEGORY_COLORS : STATUS_COLORS;
    const bounds = new window.google.maps.LatLngBounds();

    locations.forEach(loc => {
      const key = colorBy === 'category' ? loc.category : loc.status;
      const color = palette[key] || '#6B7280';

      const marker = new window.google.maps.Marker({
        position: { lat: loc.latitude, lng: loc.longitude },
        map,
        title: loc.title,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: color,
          fillOpacity: 0.85,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
      });

      marker.addListener('click', () => {
        if (!infoWindowRef.current) return;
        infoWindowRef.current.setContent(`
          <div style="font-family: sans-serif; font-size: 13px; max-width: 220px;">
            <div style="font-weight: 600; margin-bottom: 4px;">${loc.title}</div>
            <div style="color: #6B7280; margin-bottom: 4px;">${loc.address || ''}</div>
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              <span style="background:${CATEGORY_COLORS[loc.category] || '#6B7280'}; color:#fff; padding:2px 6px; border-radius:4px; font-size:11px;">${loc.category}</span>
              <span style="background:${STATUS_COLORS[loc.status] || '#6B7280'}; color:#fff; padding:2px 6px; border-radius:4px; font-size:11px;">${loc.status}</span>
            </div>
            <div style="color:#9CA3AF; font-size:11px; margin-top:6px;">
              Reported ${new Date(loc.createdAt).toLocaleDateString()}
            </div>
          </div>
        `);
        infoWindowRef.current.open(map, marker);
      });

      markersRef.current.push(marker);
      bounds.extend({ lat: loc.latitude, lng: loc.longitude });
    });

    if (locations.length === 1) {
      map.setCenter({ lat: locations[0].latitude, lng: locations[0].longitude });
      map.setZoom(14);
    } else {
      map.fitBounds(bounds);
    }
  }, [locations, colorBy]);

  return <div ref={mapRef} className="w-full h-[600px] rounded-lg shadow-md" />;
};

export default IssuesMapView;
