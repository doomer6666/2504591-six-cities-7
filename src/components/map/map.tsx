import { memo, useEffect, useRef } from 'react';
import { Map as LeafletMap, Marker, TileLayer } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { City, Offer } from '@/types';
import { activeCustomIcon, defaultCustomIcon } from './map.constants';

const TileLayerSettings = {
  UrlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  Attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  MaxZoom: 19,
} as const;

type MapProps = {
  city: City;
  offers: Offer[];
  activeOfferId?: string | null;
  className?: string;
};

function Map({
  city,
  offers,
  activeOfferId = null,
  className,
}: MapProps): JSX.Element {
  const mapRef = useRef<HTMLElement | null>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markersRef = useRef<globalThis.Map<string, Marker>>(
    new globalThis.Map<string, Marker>(),
  );
  const { latitude, longitude, zoom } = city.location;

  useEffect(() => {
    if (!mapRef.current) {
      return;
    }

    const map = new LeafletMap(mapRef.current, {
      center: [latitude, longitude],
      zoom,
    });
    mapInstanceRef.current = map;

    new TileLayer(TileLayerSettings.UrlTemplate, {
      attribution: TileLayerSettings.Attribution,
      maxZoom: TileLayerSettings.MaxZoom,
    }).addTo(map);
    const markers = markersRef.current;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markers.clear();
    };
  }, [latitude, longitude, zoom]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) {
      return;
    }

    const offerIds = new Set(offers.map((offer) => offer.id));
    markersRef.current.forEach((marker, offerId) => {
      if (!offerIds.has(offerId)) {
        map.removeLayer(marker);
        markersRef.current.delete(offerId);
      }
    });

    offers.forEach((offer) => {
      let marker = markersRef.current.get(offer.id);
      if (marker) {
        marker.setLatLng([offer.location.latitude, offer.location.longitude]);
      } else {
        marker = new Marker(
          [offer.location.latitude, offer.location.longitude],
          {
            icon: defaultCustomIcon,
            title: offer.title,
            alt: offer.title,
          },
        ).addTo(map);
        markersRef.current.set(offer.id, marker);
      }

      marker.setIcon(
        offer.id === activeOfferId ? activeCustomIcon : defaultCustomIcon,
      );
    });
  }, [activeOfferId, latitude, longitude, offers, zoom]);

  return (
    <section
      className={className ? `${className} map` : 'cities__map map'}
      ref={mapRef}
      aria-label="Map of rental offers"
    />
  );
}

const MemoizedMap = memo(Map);

export default MemoizedMap;
