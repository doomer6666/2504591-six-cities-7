import { Link } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { OfferList } from '@/components/offer-list';
import { selectAuthInfo, selectFavoriteOffers } from '@/app/store/selector';
import { fetchFavoriteOffers, logout } from '@/app/store/action';
import type { AppDispatch } from '@/app/store';
import type { Offer } from '@/types';

export const FavoritesPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const offers = useSelector(selectFavoriteOffers);
  const authInfo = useSelector(selectAuthInfo);
  useEffect(() => {
    void dispatch(fetchFavoriteOffers());
  }, [dispatch]);
  const offersByCity = useMemo(
    () =>
      offers.reduce<Record<string, Offer[]>>((grouped, offer) => {
        const cityName = offer.city.name;
        grouped[cityName] = [...(grouped[cityName] ?? []), offer];
        return grouped;
      }, {}),
    [offers],
  );
  const cities = Object.keys(offersByCity);

  return (
    <div className="page">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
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
                <li className="header__nav-item user">
                  <Link
                    className="header__nav-link header__nav-link--profile"
                    to="/favorites"
                  >
                    <div className="header__avatar-wrapper user__avatar-wrapper"></div>
                    <span className="header__user-name user__name">
                      {authInfo?.email}
                    </span>
                    <span className="header__favorite-count">
                      {offers.length}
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
              </ul>
            </nav>
          </div>
        </div>
      </header>

      <main className="page__main page__main--favorites">
        <div className="page__favorites-container container">
          <section className="favorites">
            <h1 className="favorites__title">Saved listing</h1>
            {cities.length > 0 ? (
              <ul className="favorites__list">
                {cities.map((city) => (
                  <li className="favorites__locations-items" key={city}>
                    <div className="favorites__locations locations locations--current">
                      <div className="locations__item">
                        <span className="locations__item-link">{city}</span>
                      </div>
                    </div>
                    <OfferList
                      offers={offersByCity[city]}
                      variant="favorite"
                      className="favorites__places"
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="favorites__empty">
                <b className="favorites__empty-title">Nothing yet</b>
                <p>
                  Save properties by clicking the bookmark icon on the
                  property&apos;s page.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to="/">
          <img
            className="footer__logo"
            src="img/logo.svg"
            alt="6 cities logo"
            width="64"
            height="33"
          />
        </Link>
      </footer>
    </div>
  );
};
