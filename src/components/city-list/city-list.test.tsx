import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

  it('should call onCitySelect with city name on click', async () => {
    const user = userEvent.setup();
    const onCitySelect = vi.fn();

    render(
      <CityList
        cities={mockCities}
        selectedCity="Paris"
        onCitySelect={onCitySelect}
      />,
    );

    await user.click(screen.getByText('Amsterdam'));

    expect(onCitySelect).toHaveBeenCalledTimes(1);
    expect(onCitySelect).toHaveBeenCalledWith('Amsterdam');
  });

  it('should call onCitySelect when selected city is clicked again', async () => {
    const user = userEvent.setup();
    const onCitySelect = vi.fn();

    render(
      <CityList
        cities={mockCities}
        selectedCity="Paris"
        onCitySelect={onCitySelect}
      />,
    );

    await user.click(screen.getByText('Paris'));

    expect(onCitySelect).toHaveBeenCalledWith('Paris');
  });
});
