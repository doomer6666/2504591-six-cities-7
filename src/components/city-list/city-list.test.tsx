import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { CityList } from './city-list';
import { mockCities } from '@/mocks/offers';

describe('CityList', () => {
  it('should render all cities', () => {
    render(
      <CityList
        cities={mockCities}
        selectedCity="Paris"
        onCitySelect={vi.fn()}
      />,
    );

    mockCities.forEach((city) => {
      expect(screen.getByText(city.name)).toBeInTheDocument();
    });
  });

  it('should mark selected city as active', () => {
    const { container } = render(
      <CityList
        cities={mockCities}
        selectedCity="Amsterdam"
        onCitySelect={vi.fn()}
      />,
    );

    const activeLink = container.querySelector('.tabs__item--active');

    expect(activeLink).toHaveTextContent('Amsterdam');
    expect(activeLink).toHaveAttribute('aria-current', 'page');
  });

  it('should not mark any city as active when selected city is not in list', () => {
    const { container } = render(
      <CityList
        cities={mockCities}
        selectedCity="Berlin"
        onCitySelect={vi.fn()}
      />,
    );

    expect(container.querySelector('.tabs__item--active')).toBeNull();
  });

  it('should render empty list when no cities are provided', () => {
    const { container } = render(
      <CityList cities={[]} selectedCity="Paris" onCitySelect={vi.fn()} />,
    );

    expect(container.querySelectorAll('.locations__item')).toHaveLength(0);
  });
});
