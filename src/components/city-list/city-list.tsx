import { memo } from 'react';
import type { City } from '@/types';

type CityListProps = {
  cities: City[];
  selectedCity: string;
  onCitySelect: (cityName: string) => void;
};

const CityListComponent = ({
  cities,
  selectedCity,
  onCitySelect,
}: CityListProps) => (
  <section className="locations container">
    <ul className="locations__list tabs__list">
      {cities.map((city) => (
        <li className="locations__item" key={city.name}>
          <a
            className={`locations__item-link tabs__item${city.name === selectedCity ? ' tabs__item--active' : ''}`}
            role="button"
            tabIndex={0}
            aria-current={city.name === selectedCity ? 'page' : undefined}
            onClick={() => onCitySelect(city.name)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                onCitySelect(city.name);
              }
            }}
          >
            <span>{city.name}</span>
          </a>
        </li>
      ))}
    </ul>
  </section>
);

export const CityList = memo(CityListComponent);
