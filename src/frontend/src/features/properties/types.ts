import { Price, Location } from '../../backend';

export interface PropertyFormData {
  name: string;
  type: 'stay' | 'event';
  description: string;
  currency: string;
  amount: string;
  city: string;
  country: string;
  locationType: string;
  latitude: string;
  longitude: string;
  images: string[];
}

export function formDataToBackend(data: PropertyFormData): {
  name: string;
  type: string;
  description: string;
  price: Price;
  location: Location;
  images: string[];
} {
  return {
    name: data.name,
    type: data.type,
    description: data.description,
    price: {
      currency: data.currency,
      amount: BigInt(Math.round(parseFloat(data.amount) * 100)),
    },
    location: {
      _type: data.locationType,
      city: data.city,
      country: data.country,
      coordinates: data.latitude && data.longitude
        ? {
            lat: parseFloat(data.latitude),
            long: parseFloat(data.longitude),
          }
        : undefined,
    },
    images: data.images,
  };
}

export function backendToFormData(property: {
  name: string;
  _type: string;
  description: string;
  price: Price;
  location: Location;
  images: string[];
}): PropertyFormData {
  return {
    name: property.name,
    type: property._type === 'event' ? 'event' : 'stay',
    description: property.description,
    currency: property.price.currency,
    amount: (Number(property.price.amount) / 100).toFixed(2),
    city: property.location.city,
    country: property.location.country,
    locationType: property.location._type,
    latitude: property.location.coordinates?.lat.toString() || '',
    longitude: property.location.coordinates?.long.toString() || '',
    images: property.images,
  };
}
