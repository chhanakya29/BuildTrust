import React, { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

export interface MapMarkerData {
  id: string;
  latitude: number;
  longitude: number;
  popupText?: string;
  onClick?: () => void;
  // If provided, we'll render this custom HTML element instead of the default pin
  element?: HTMLDivElement;
}

interface MapComponentProps {
  center: [number, number]; // [lng, lat]
  zoom?: number;
  markers?: MapMarkerData[];
  routeCoordinates?: [number, number][]; // Array of [lng, lat]
  className?: string;
  onMapLoad?: (map: maplibregl.Map) => void;
  onMapClick?: (lng: number, lat: number) => void;
}

export default function MapComponent({
  center,
  zoom = 13,
  markers = [],
  routeCoordinates = [],
  className = '',
  onMapLoad,
  onMapClick
}: MapComponentProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const activeMarkersRef = useRef<maplibregl.Marker[]>([]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Use Carto Light style for clean, zero-config styling
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
      center: center,
      zoom: zoom,
      attributionControl: false
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('click', (e) => {
      onMapClick?.(e.lngLat.lng, e.lngLat.lat);
    });

    map.on('load', () => {
      mapInstanceRef.current = map;
      
      // Draw initial route if available
      if (routeCoordinates.length > 0) {
        drawRoute(map, routeCoordinates);
      }

      if (onMapLoad) {
        onMapLoad(map);
      }
    });

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []); // Run once on mount

  // Update center when prop changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo({ center, speed: 0.8 });
  }, [center[0], center[1]]);

  // Update zoom when prop changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setZoom(zoom);
  }, [zoom]);

  // Draw or update route coordinates
  const drawRoute = (map: maplibregl.Map, coords: [number, number][]) => {
    const sourceId = 'route-source';
    const layerId = 'route-layer';

    const geojson: any = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: coords
      }
    };

    if (map.getSource(sourceId)) {
      const source = map.getSource(sourceId) as maplibregl.GeoJSONSource;
      source.setData(geojson);
    } else {
      map.addSource(sourceId, {
        type: 'geojson',
        data: geojson
      });

      map.addLayer({
        id: layerId,
        type: 'line',
        source: sourceId,
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#2563eb', // Blue-600 color
          'line-width': 5,
          'line-opacity': 0.85
        }
      });
    }
  };

  // Sync route coordinates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !map.isStyleLoaded()) return;

    if (routeCoordinates.length > 0) {
      drawRoute(map, routeCoordinates);
    } else {
      // Remove layer and source if empty
      if (map.getLayer('route-layer')) map.removeLayer('route-layer');
      if (map.getSource('route-source')) map.removeSource('route-source');
    }
  }, [routeCoordinates, mapInstanceRef.current]);

  // Sync markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old markers
    activeMarkersRef.current.forEach(m => m.remove());
    activeMarkersRef.current = [];

    // Add new markers
    markers.forEach(markerData => {
      const markerOptions: maplibregl.MarkerOptions = {};
      
      if (markerData.element) {
        markerOptions.element = markerData.element;
      }

      const marker = new maplibregl.Marker(markerOptions)
        .setLngLat([markerData.longitude, markerData.latitude])
        .addTo(map);

      if (markerData.popupText) {
        const popup = new maplibregl.Popup({ offset: 25 })
          .setHTML(`<div class="p-1 font-sans text-xs font-bold text-slate-800">${markerData.popupText}</div>`);
        marker.setPopup(popup);
      }

      if (markerData.onClick) {
        if (markerData.element) {
          markerData.element.addEventListener('click', (e) => {
            e.stopPropagation();
            markerData.onClick?.();
          });
        } else {
          marker.getElement().addEventListener('click', (e) => {
            e.stopPropagation();
            markerData.onClick?.();
          });
        }
      }

      activeMarkersRef.current.push(marker);
    });
  }, [markers, mapInstanceRef.current]);

  return (
    <div 
      ref={mapContainerRef} 
      className={`w-full h-full rounded-2xl overflow-hidden shadow-inner ${className}`}
      style={{ minHeight: '200px' }}
    />
  );
}
