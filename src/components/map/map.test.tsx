import { render } from '@testing-library/react';
import MapView from './map';
import { activeCustomIcon, defaultCustomIcon } from './map.constants';
import { mockCity, mockOffers } from '@/mocks/offers';

/* eslint-disable prefer-arrow-callback
 -- конструкторы leaflet вызываются через new,
  стрелочные функции не могут быть конструкторами */
const leaflet = vi.hoisted(() => {
  const mapInstance = { remove: vi.fn(), removeLayer: vi.fn() };
  const tileLayerInstance = { addTo: vi.fn() };
  const markerInstances: Array<{
    addTo: ReturnType<typeof vi.fn>;
    setLatLng: ReturnType<typeof vi.fn>;
    setIcon: ReturnType<typeof vi.fn>;
  }> = [];
  const MapCtor = vi.fn(function MapMock() {
    return mapInstance;
  });
  const TileLayerCtor = vi.fn(function TileLayerMock() {
    return tileLayerInstance;
  });
  const MarkerCtor = vi.fn(function MarkerMock() {
    const marker = { addTo: vi.fn(), setLatLng: vi.fn(), setIcon: vi.fn() };
    marker.addTo.mockReturnValue(marker);
    markerInstances.push(marker);
    return marker;
  });
  const IconCtor = vi.fn(function IconMock() {
    return {};
  });

  return {
    mapInstance,
    tileLayerInstance,
    markerInstances,
    MapCtor,
    TileLayerCtor,
    MarkerCtor,
    IconCtor,
  };
});

vi.mock('leaflet', () => ({
  Map: leaflet.MapCtor,
  TileLayer: leaflet.TileLayerCtor,
  Marker: leaflet.MarkerCtor,
  Icon: leaflet.IconCtor,
}));

describe('Map', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    leaflet.markerInstances.length = 0;
  });

  it('should render map section with default class and label', () => {
    const { container } = render(
      <MapView city={mockCity} offers={mockOffers} />,
    );

    const section = container.querySelector('section');

    expect(section).toHaveAttribute('aria-label', 'Map of rental offers');
    expect(section).toHaveClass('cities__map', 'map');
  });

  it('should apply custom class name', () => {
    const { container } = render(
      <MapView city={mockCity} offers={[]} className="offer__map" />,
    );

    const section = container.querySelector('section');

    expect(section).toHaveClass('offer__map', 'map');
    expect(section).not.toHaveClass('cities__map');
  });

  it('should create leaflet map with city center and zoom', () => {
    render(<MapView city={mockCity} offers={mockOffers} />);

    expect(leaflet.MapCtor).toHaveBeenCalledWith(expect.any(HTMLElement), {
      center: [mockCity.location.latitude, mockCity.location.longitude],
      zoom: mockCity.location.zoom,
    });
  });

  it('should add tile layer to created map', () => {
    render(<MapView city={mockCity} offers={mockOffers} />);

    expect(leaflet.TileLayerCtor).toHaveBeenCalledWith(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      expect.objectContaining({ maxZoom: 19 }),
    );
    expect(leaflet.tileLayerInstance.addTo).toHaveBeenCalledWith(
      leaflet.mapInstance,
    );
  });

  it('should add a marker for every offer', () => {
    render(<MapView city={mockCity} offers={mockOffers} />);

    expect(leaflet.MarkerCtor).toHaveBeenCalledTimes(mockOffers.length);
    expect(leaflet.MarkerCtor).toHaveBeenNthCalledWith(
      1,
      [mockOffers[0].location.latitude, mockOffers[0].location.longitude],
      expect.objectContaining({
        title: mockOffers[0].title,
        alt: mockOffers[0].title,
      }),
    );
    leaflet.markerInstances.forEach((marker) => {
      expect(marker.addTo).toHaveBeenCalledWith(leaflet.mapInstance);
    });
  });

  it('should set active icon only for active offer marker', () => {
    render(<MapView city={mockCity} offers={mockOffers} activeOfferId="2" />);

    expect(leaflet.markerInstances[0].setIcon).toHaveBeenCalledWith(
      defaultCustomIcon,
    );
    expect(leaflet.markerInstances[1].setIcon).toHaveBeenCalledWith(
      activeCustomIcon,
    );
    expect(leaflet.markerInstances[2].setIcon).toHaveBeenCalledWith(
      defaultCustomIcon,
    );
  });

  it('should remove map on unmount', () => {
    const { unmount } = render(<MapView city={mockCity} offers={mockOffers} />);

    unmount();

    expect(leaflet.mapInstance.remove).toHaveBeenCalledTimes(1);
  });

  it('should remove markers of offers that disappeared', () => {
    const { rerender } = render(
      <MapView city={mockCity} offers={mockOffers} />,
    );

    rerender(<MapView city={mockCity} offers={[mockOffers[0]]} />);

    expect(leaflet.mapInstance.removeLayer).toHaveBeenCalledWith(
      leaflet.markerInstances[1],
    );
    expect(leaflet.mapInstance.removeLayer).toHaveBeenCalledWith(
      leaflet.markerInstances[2],
    );
    expect(leaflet.mapInstance.removeLayer).toHaveBeenCalledTimes(2);
  });
});
