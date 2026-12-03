import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicOnlyRoute } from './PublicOnlyRoute';
import { FavoritesPage } from '@pages/favorites';
import MainPage from '@/pages/main-page';
import { LoginPage } from '@/pages/login';
import { OfferPage } from '@pages/offer-page';
import { NotFoundPage } from '@/pages/not-found';

const router = createBrowserRouter([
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
    children: [{ path: '/favorites', element: <FavoritesPage /> }],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export const AppRouterProvider = () => <RouterProvider router={router} />;
