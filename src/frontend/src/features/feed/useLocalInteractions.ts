import { useEffect, useState } from 'react';

const VIEWED_PROPERTIES_KEY = 'citiviser_viewed_properties';
const FAVORITE_PROPERTIES_KEY = 'citiviser_favorite_properties';

export function useLocalInteractions() {
  const [viewedProperties, setViewedProperties] = useState<string[]>([]);
  const [favoriteProperties, setFavoriteProperties] = useState<string[]>([]);

  useEffect(() => {
    // Load from localStorage on mount
    try {
      const viewed = localStorage.getItem(VIEWED_PROPERTIES_KEY);
      const favorites = localStorage.getItem(FAVORITE_PROPERTIES_KEY);
      
      if (viewed) {
        setViewedProperties(JSON.parse(viewed));
      }
      if (favorites) {
        setFavoriteProperties(JSON.parse(favorites));
      }
    } catch (error) {
      console.error('Failed to load local interactions:', error);
    }
  }, []);

  const recordView = (propertyId: string) => {
    setViewedProperties((prev) => {
      const updated = [...new Set([...prev, propertyId])];
      // Keep only last 50 views
      const trimmed = updated.slice(-50);
      try {
        localStorage.setItem(VIEWED_PROPERTIES_KEY, JSON.stringify(trimmed));
      } catch (error) {
        console.error('Failed to save viewed property:', error);
      }
      return trimmed;
    });
  };

  const recordFavorite = (propertyId: string) => {
    setFavoriteProperties((prev) => {
      const updated = [...new Set([...prev, propertyId])];
      try {
        localStorage.setItem(FAVORITE_PROPERTIES_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to save favorite property:', error);
      }
      return updated;
    });
  };

  const removeFavorite = (propertyId: string) => {
    setFavoriteProperties((prev) => {
      const updated = prev.filter((id) => id !== propertyId);
      try {
        localStorage.setItem(FAVORITE_PROPERTIES_KEY, JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to remove favorite property:', error);
      }
      return updated;
    });
  };

  return {
    viewedProperties,
    favoriteProperties,
    recordView,
    recordFavorite,
    removeFavorite,
  };
}
