import { PropertyView } from '../../backend';

// Seasonal weights for Delhi (wedding season, holidays, etc.)
const SEASONAL_WEIGHTS: Record<number, number> = {
  0: 1.0,  // January - New Year
  1: 1.2,  // February - Wedding season
  2: 1.3,  // March - Wedding season peak
  3: 1.1,  // April - Spring
  4: 0.9,  // May - Hot summer
  5: 0.8,  // June - Monsoon start
  6: 0.8,  // July - Monsoon
  7: 0.9,  // August - Monsoon
  8: 1.0,  // September - Post-monsoon
  9: 1.2,  // October - Festive season
  10: 1.4, // November - Wedding season peak
  11: 1.3, // December - Wedding season + holidays
};

export function rankProperties(
  properties: PropertyView[],
  viewedPropertyIds: string[],
  favoritePropertyIds: string[]
): PropertyView[] {
  const now = Date.now();
  const currentMonth = new Date().getMonth();
  const seasonalWeight = SEASONAL_WEIGHTS[currentMonth] || 1.0;

  const scoredProperties = properties.map((property) => {
    let score = 0;

    // 1. Verification boost (high priority)
    if (property.status.status.toLowerCase() === 'verified') {
      score += 100;
    } else if (property.status.status.toLowerCase() === 'approved') {
      score += 80;
    } else if (property.status.status.toLowerCase() === 'pending') {
      score += 30;
    }

    // 2. Recency boost (newer listings get priority)
    const ageInDays = (now - Number(property.createdAt) / 1000000) / (1000 * 60 * 60 * 24);
    if (ageInDays < 7) {
      score += 50;
    } else if (ageInDays < 30) {
      score += 30;
    } else if (ageInDays < 90) {
      score += 10;
    }

    // 3. Seasonal weighting for Delhi
    score *= seasonalWeight;

    // 4. User interaction boosts
    if (favoritePropertyIds.includes(property.id)) {
      score += 60; // Strong signal
    }
    if (viewedPropertyIds.includes(property.id)) {
      score += 20; // Moderate signal
    }

    // 5. Completeness score (properties with images and good descriptions)
    if (property.images && property.images.length > 0) {
      score += 15;
    }
    if (property.description && property.description.length > 100) {
      score += 10;
    }

    // 6. Price attractiveness (mid-range properties get slight boost)
    const priceInINR = Number(property.price.amount) / 100;
    if (priceInINR >= 1000 && priceInINR <= 10000) {
      score += 5;
    }

    return {
      property,
      score,
    };
  });

  // Sort by score descending
  scoredProperties.sort((a, b) => b.score - a.score);

  return scoredProperties.map((item) => item.property);
}
