import { Link } from 'react-router-dom';
import { OfferList } from '@/components/offer-list';
import MapView from '@/components/map';
import { CityList } from '@/components/city-list';
import { SortOptions, type SortType } from '@/components/sort-options';
import { MainEmpty } from '@/components/main-empty';
import { useDispatch, useSelector } from 'react-redux';
import { useCallback, useMemo, useState } from 'react';
import { changeCityName, logout } from '@/app/store/action';
import {
  selectAuthInfo,
  selectAuthorizationStatus,
  selectCity,
  selectCityOffers,
  selectFavoriteOffers,
} from '@/app/store/selector';
import type { AppDispatch } from '@/app/store';
import { CITIES } from '@/const';

const MainPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const cityName = useSelector(selectCity);
  const favoriteOffers = useSelector(selectFavoriteOffers);
  const authorizationStatus = useSelector(selectAuthorizationStatus);
  const authInfo = useSelector(selectAuthInfo);
  const offers = useSelector(selectCityOffers);
  const [sortType, setSortType] = useState<SortType>('Popular');
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const city = CITIES.find((item) => item.name === cityName);
  const handleCitySelect = useCallback(
    (name: string) => {
      dispatch(changeCityName(name));
      setActiveOfferId(null);
    },
    [dispatch],
  );
  const handleActiveOfferChange = useCallback((offerId: string | null) => {
    setActiveOfferId(offerId);
  }, []);
  const sortedOffers = useMemo(() => {
    switch (sortType) {
      case 'Price: low to high':
        return [...offers].sort((first, second) => first.price - second.price);
      case 'Price: high to low':
        return [...offers].sort((first, second) => second.price - first.price);
      case 'Top rated first':
        return [...offers].sort(
          (first, second) => second.rating - first.rating,
        );
      default:
        return offers;
    }
  }, [offers, sortType]);

  if (!city) {
    return (
      <MainEmpty
        cityName={cityName}
        cities={CITIES}
        onCitySelect={handleCitySelect}
      />
    );
  }

  return (
    <div className="page page--gray page--main">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link
                className="header__logo-link header__logo-link--active"
                to="/"
              >
                <img
                  className="header__logo"
                  src="img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </Link>
            </div>
            <nav className="header__nav">
              <ul className="header__nav-list">
                {authorizationStatus === 'authorized' && authInfo ? (
                  <>
                    <li className="header__nav-item user">
                      <Link
                        className="header__nav-link header__nav-link--profile"
                        to="/favorites"
                      >
                        <div className="header__avatar-wrapper user__avatar-wrapper">
                          {authInfo.avatarUrl && (
                            <img
                              className="user__avatar"
                              src={authInfo.avatarUrl}
                              alt={authInfo.email}
                            />
                          )}
                        </div>
                        <span className="header__user-name user__name">
                          {authInfo.email}
                        </span>
                        <span className="header__favorite-count">
                          {favoriteOffers.length}
                        </span>
                      </Link>
                    </li>
                    <li className="header__nav-item">
                      <button
                        className="header__nav-link"
                        style={{
                          appearance: 'none',
                          WebkitAppearance: 'none',
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: 'inherit',
                          fontFamily: 'inherit',
                          fontSize: 14,
                          lineHeight: 1.2143,
                          cursor: 'pointer',
                        }}
                        type="button"
                        onClick={() => {
                          void dispatch(logout());
                        }}
                      >
                        <span className="header__signout">Sign out</span>
                      </button>
                    </li>
                  </>
                ) : (
                  <li className="header__nav-item user">
                    <Link
                      className="header__nav-link header__nav-link--profile"
                      to="/login"
                    >
                      <span className="header__login">Sign in</span>
                    </Link>
                  </li>
                )}
              </ul>
            </nav>
          </div>
        </div>
      </header>

      {offers.length === 0 ? (
        <MainEmpty
          cityName={cityName}
          cities={CITIES}
          onCitySelect={handleCitySelect}
        />
      ) : (
        <main className="page__main page__main--index">
          <h1 className="visually-hidden">Cities</h1>
          <div className="tabs">
            <CityList
              cities={CITIES}
              selectedCity={cityName}
              onCitySelect={handleCitySelect}
            />
          </div>
          <div className="cities">
            <div className="cities__places-container container">
              <section className="cities__places places">
                <h2 className="visually-hidden">Places</h2>
                <b className="places__found">
                  {offers.length} places to stay in {cityName}
                </b>
                <SortOptions
                  sortType={sortType}
                  onSortTypeChange={setSortType}
                />
                <OfferList
                  offers={sortedOffers}
                  className="cities__places-list places__list tabs__content"
                  onActiveOfferChange={handleActiveOfferChange}
                />
              </section>
              <div className="cities__right-section">
                <MapView
                  city={city}
                  offers={offers}
                  activeOfferId={activeOfferId}
                />
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
};

export default MainPage;
