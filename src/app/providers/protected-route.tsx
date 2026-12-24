import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Spinner } from '@/components/spinner/spinner';
import { selectAuthorizationStatus } from '@/app/store/selector';

export const ProtectedRoute = () => {
  const authorizationStatus = useSelector(selectAuthorizationStatus);

  if (authorizationStatus === 'unknown') {
    return <Spinner />;
  }

  if (authorizationStatus !== 'authorized') {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
