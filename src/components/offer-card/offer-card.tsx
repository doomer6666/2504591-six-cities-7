import { memo, useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { changeFavoriteStatus } from '@/app/store/action';
import { selectAuthorizationStatus } from '@/app/store/selector';
import type { AppDispatch } from '@/app/store';
import type { CardVariant, Offer } from '@/types';

const MAX_RATING = 5;

type OfferCardProps = {
  offer: Offer;
  variant?: CardVariant;
  onActiveOfferChange?: (offerId: string | null) => void;
  isActive?: boolean;
};

const OfferCardComponent = ({
  offer,
  variant = 'city',
  onActiveOfferChange,
  isActive = false,
}: OfferCardProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const authorizationStatus = useSelector(selectAuthorizationStatus);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleFavoriteClick = useCallback(async () => {
    if (authorizationStatus !== 'authorized') {
      navigate('/login');
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(
        changeFavoriteStatus({
          offerId: offer.id,
          status: offer.isFavorite ? 0 : 1,
        }),
      ).unwrap();
    } catch {
      // Ошибка сети игнорируется: кнопка разблокируется в finally
    } finally {
      setIsSubmitting(false);
    }
  }, [authorizationStatus, dispatch, navigate, offer.id, offer.isFavorite]);
  const handleMouseEnter = useCallback(
    () => onActiveOfferChange?.(offer.id),
    [offer.id, onActiveOfferChange],
  );
  const handleMouseLeave = useCallback(
    () => onActiveOfferChange?.(null),
    [onActiveOfferChange],
  );
  const getCardClassName = () => {
    switch (variant) {
      case 'favorite':
        return 'favorites__card place-card';
      case 'near':
        return 'near-places__card place-card';
      default:
        return 'cities__card place-card';
    }
  };

  const getImageWrapperClassName = () => {
    switch (variant) {
      case 'favorite':
        return 'favorites__image-wrapper place-card__image-wrapper';
      case 'near':
        return 'near-places__image-wrapper place-card__image-wrapper';
      default:
        return 'cities__image-wrapper place-card__image-wrapper';
    }
  };

  const isFavoriteCard = variant === 'favorite';
  const cardClassName = getCardClassName();
  const imageWrapperClassName = getImageWrapperClassName();
  const infoClassName = isFavoriteCard
    ? 'favorites__card-info place-card__info'
    : 'place-card__info';

  return (
    <article
      className={cardClassName}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-current={isActive ? 'true' : undefined}
    >
      {offer.isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={imageWrapperClassName}>
        <Link to={`/offer/${offer.id}`}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            width={isFavoriteCard ? '150' : '260'}
            height={isFavoriteCard ? '110' : '200'}
            alt={offer.title}
          />
        </Link>
      </div>
      <div className={infoClassName}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&#47;&nbsp;night</span>
          </div>
          <button
            className={`place-card__bookmark-button button${offer.isFavorite ? ' place-card__bookmark-button--active' : ''}`}
            type="button"
            onClick={() => void handleFavoriteClick()}
            disabled={isSubmitting}
          >
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use xlinkHref="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">
              {offer.isFavorite ? 'In bookmarks' : 'To bookmarks'}
            </span>
          </button>
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span style={{ width: `${(offer.rating / MAX_RATING) * 100}%` }} />
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={`/offer/${offer.id}`}>{offer.title}</Link>
        </h2>
        <p className="place-card__type">
          {offer.type[0].toUpperCase() + offer.type.slice(1)}
        </p>
      </div>
    </article>
  );
};

export const OfferCard = memo(OfferCardComponent);
