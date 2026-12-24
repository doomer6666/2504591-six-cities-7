import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { MainEmpty } from './main-empty';
import { mockCities } from '@/mocks/offers';

describe('MainEmpty', () => {
  it('should render "No places to stay available" message', () => {
    render(
      <MainEmpty cityName="Paris" cities={mockCities} onCitySelect={vi.fn()} />,
    );

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
    expect(
      screen.getByText(
        'We could not find any property available at the moment in Paris',
      ),
    ).toBeInTheDocument();
  });

  it('should render city list', () => {
    render(
      <MainEmpty cityName="Paris" cities={mockCities} onCitySelect={vi.fn()} />,
    );

    mockCities.forEach((city) => {
      expect(screen.getByText(city.name)).toBeInTheDocument();
    });
  });
});
