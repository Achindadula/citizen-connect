import React, { useEffect, useRef } from 'react';

interface GoogleMapComponentProps {
  latitude?: number;
  longitude?: number;
  onLocationSelect?: (location: { latitude: number; longitude: number }) => void;
}

const GoogleMapComponent: React.FC<GoogleMapComponentProps> = ({ 
  latitude, 
  longitude, 
  onLocationSelect 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const initializedRef = useRef(false);

  // Initialize map only once
  useEffect(() => {
    if (!window.google || !mapRef.current || initializedRef.current) {
      return;
    }

    const map = new window.google.maps.Map(mapRef.current, {
      center: { lat: latitude || 7.8731, lng: longitude || 80.7718 },
      zoom: 8,
    });

    const marker = new window.google.maps.Marker({
      position: { lat: latitude || 7.8731, lng: longitude || 80.7718 },
      map: map,
      draggable: !!onLocationSelect,
    });

    googleMapRef.current = map;
    markerRef.current = marker;
    initializedRef.current = true;

    if (onLocationSelect) {
      marker.addListener('dragend', () => {
        const position = marker.getPosition();
        if (position) {
          onLocationSelect({
            latitude: position.lat(),
            longitude: position.lng(),
          });
        }
      });

      map.addListener('click', (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          marker.setPosition(e.latLng);
          onLocationSelect({
            latitude: e.latLng.lat(),
            longitude: e.latLng.lng(),
          });
        }
      });
    }
  }, []);

  // Update marker position when props change
  useEffect(() => {
    if (markerRef.current && latitude !== undefined && longitude !== undefined) {
      const newPosition = { lat: latitude, lng: longitude };
      markerRef.current.setPosition(newPosition);
      if (googleMapRef.current) {
        googleMapRef.current.setCenter(newPosition);
      }
    }
  }, [latitude, longitude]);

  return <div ref={mapRef} className="w-full h-96 rounded-lg shadow-md" />;
};

export default GoogleMapComponent;
