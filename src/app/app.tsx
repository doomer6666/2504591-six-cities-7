import { AppRouterProvider } from './providers';
import { Spinner } from '@/components/spinner/spinner';
import { useSelector } from 'react-redux';
import {
  selectAuthError,
  selectAuthorizationStatus,
  selectOffersError,
  selectOffersStatus,
} from './store/selector';

export const App = () => {
  const offersStatus = useSelector(selectOffersStatus);
  const offersError = useSelector(selectOffersError);
  const authorizationStatus = useSelector(selectAuthorizationStatus);
  const authError = useSelector(selectAuthError);

  if (
    offersStatus === 'idle' ||
    offersStatus === 'loading' ||
    authorizationStatus === 'unknown'
  ) {
    return <Spinner />;
  }

  if (offersStatus === 'failed') {
    return (
      <div className="app-status" role="alert">
        {offersError ?? 'Сервер предложений временно недоступен.'}
      </div>
    );
  }

  if (authError) {
    return (
      <div className="app-status" role="alert">
        {authError}
      </div>
    );
  }

  return <AppRouterProvider />;
};
