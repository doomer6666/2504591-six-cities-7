import type { AuthInfo, City, Offer, OfferDetails, Review } from '@/types';

export const mockCity: City = {
  name: 'Paris',
  location: { latitude: 48.8566, longitude: 2.3522, zoom: 13 },
};

export const mockCities: City[] = [
  mockCity,
  {
    name: 'Amsterdam',
    location: { latitude: 52.3676, longitude: 4.9041, zoom: 13 },
  },
  {
    name: 'Cologne',
    location: { latitude: 50.9375, longitude: 6.9603, zoom: 13 },
  },
];

export const makeOffer = (overrides: Partial<Offer> = {}): Offer => ({
  id: '1',
  title: 'Beautiful & luxurious apartment at great location',
  type: 'apartment',
  city: mockCity,
  location: { latitude: 48.8566, longitude: 2.3522, zoom: 16 },
  price: 120,
  rating: 4.5,
  isPremium: false,
  isFavorite: false,
  previewImage: 'img/apartment-01.jpg',
  ...overrides,
});

export const mockOffers: Offer[] = [
  makeOffer({ id: '1', title: 'First offer', price: 100, rating: 4 }),
  makeOffer({
    id: '2',
    title: 'Second offer',
    price: 200,
    rating: 3.5,
    isPremium: true,
    type: 'house',
  }),
  makeOffer({
    id: '3',
    title: 'Third offer',
    price: 150,
    rating: 5,
    isFavorite: true,
    type: 'room',
    city: mockCities[1],
  }),
];

export const makeReview = (overrides: Partial<Review> = {}): Review => ({
  id: '1',
  comment:
    'A quiet cozy and picturesque that hides behind a river by the shape of a heart',
  date: '2019-04-15',
  rating: 4,
  user: {
    name: 'Max',
    avatarUrl: 'img/avatar.svg',
    isPro: false,
  },
  ...overrides,
});

export const mockReviews: Review[] = [
  makeReview({ id: '1', comment: 'First review', date: '2019-04-15' }),
  makeReview({
    id: '2',
    comment: 'Second review',
    date: '2019-05-20',
    rating: 5,
    user: { name: 'Anna', avatarUrl: 'img/avatar2.svg', isPro: true },
  }),
];

export const mockOfferDetails: OfferDetails = {
  ...makeOffer({ id: '1', isPremium: true }),
  images: [
    'img/apartment-01.jpg',
    'img/apartment-02.jpg',
    'img/apartment-03.jpg',
  ],
  bedrooms: 3,
  maxAdults: 4,
  goods: ['Wifi', 'Heating', 'Kitchen', 'Cable TV'],
  description:
    'A quiet cozy and picturesque that hides behind a river by the shape of a heart.',
  host: {
    name: 'Angelina',
    avatarUrl: 'img/avatar.svg',
    isPro: true,
  },
};

export const mockAuthInfo: AuthInfo = {
  token: 'token',
  email: 'user@example.com',
  avatarUrl: 'img/avatar.svg',
  isPro: true,
};
