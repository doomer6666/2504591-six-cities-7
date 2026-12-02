import { memo, useCallback, useState } from 'react';
import { OfferCard } from '@/components/offer-card';
import type { Offer } from '@/types';

type OfferListProps = {
  offers: Offer[];
  variant?: 'city' | 'favorite' | 'near';
  className?: string;
  onActiveOfferChange?: (offerId: string | null) => void;
};

const OfferListComponent = ({
  offers,
  variant = 'city',
  className,
  onActiveOfferChange,
}: OfferListProps) => {
  const [activeOfferId, setActiveOfferId] = useState<string | null>(null);
  const handleOfferActiveChange = useCallback(
    (offerId: string | null) => {
      setActiveOfferId(offerId);
      onActiveOfferChange?.(offerId);
    },
    [onActiveOfferChange],
  );

  return (
    <div className={className}>
      {offers.map((offer) => (
        <OfferCard
          key={offer.id}
          offer={offer}
          variant={variant}
          onActiveOfferChange={handleOfferActiveChange}
          isActive={activeOfferId === offer.id}
        />
      ))}
    </div>
  );
};

export const OfferList = memo(OfferListComponent);
