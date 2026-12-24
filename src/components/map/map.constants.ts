import { Icon } from 'leaflet';

export const MarkerUrl = {
  Default: '/img/pin.svg',
  Active: '/img/pin-active.svg',
} as const;

export const defaultCustomIcon: Icon = new Icon({
  iconUrl: MarkerUrl.Default,
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

export const activeCustomIcon: Icon = new Icon({
  iconUrl: MarkerUrl.Active,
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});
