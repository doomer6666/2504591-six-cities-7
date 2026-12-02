import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { FavoritesPage } from '@pages/favorites';
import MainPage from '@/pages/main-page';
import { LoginPage } from '@/pages/login';
import { OfferPage } from '@pages/offer-page';
import { NotFoundPage } from '@/pages/not-found';
import { useSelector } from 'react-redux';
import { selectOffers } from '@/app/store/selector';
import { useMemo } from 'react';

export const AppRouterProvider = () => {
  const offers = useSelector(selectOffers);
  const router = useMemo(
    () =>
      createBrowserRouter([
        {
          path: '/',
          element: <MainPage />,
        },
        {
          element: <PublicOnlyRoute />,
          children: [{ path: '/login', element: <LoginPage /> }],
        },
        {
          path: '/offer/:id',
          element: <OfferPage />,
        },
        {
          path: '/404',
          element: <NotFoundPage />,
        },
        {
          element: <ProtectedRoute />,
          children: [
            {
              path: '/favorites',
              element: (
                <FavoritesPage
                  offers={offers.filter((offer) => offer.isFavorite)}
                />
              ),
            },
          ],
        },
        {
          path: '*',
          element: <NotFoundPage />,
        },
      ]),
    [offers],
  );

  return <RouterProvider router={router} />;
};
