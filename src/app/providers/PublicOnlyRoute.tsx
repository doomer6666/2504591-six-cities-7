import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Spinner } from '@/components/spinner/spinner';
import { selectAuthorizationStatus } from '@/app/store/selector';

export const PublicOnlyRoute = () => {
  const authorizationStatus = useSelector(selectAuthorizationStatus);

  if (authorizationStatus === 'unknown') {
    return <Spinner />;
  }

  return authorizationStatus === 'authorized'
    ? <Navigate to="/" replace />
    : <Outlet />;
};
