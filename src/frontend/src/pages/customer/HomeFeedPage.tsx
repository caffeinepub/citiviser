import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useListPropertiesPublic } from '../../features/properties/api/propertyQueries';
import { PropertyView } from '../../backend';
import { MapPin, IndianRupee, Sparkles, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { rankProperties } from '../../features/feed/ranking';
import { useLocalInteractions } from '../../features/feed/useLocalInteractions';
import { parseQueryError, logQueryError } from '../../utils/queryErrors';

export default function HomeFeedPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: allProperties, isLoading, isError, error, refetch, isFetching } = useListPropertiesPublic('Delhi', 'stay');
  const { viewedProperties, favoriteProperties } = useLocalInteractions();

  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold text-foreground">Sign in to view your personalized feed</h2>
          <p className="text-muted-foreground">
            Please sign in to see property recommendations tailored to your preferences.
          </p>
        </div>
      </div>
    );
  }

  const formatPrice = (amount: bigint, currency: string) => {
    const value = Number(amount) / 100;
    return `${currency} ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getStatusBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status.toLowerCase()) {
      case 'verified':
      case 'approved':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const handleRetry = () => {
    refetch();
  };

  // Parse error for user-friendly display
  const errorDetails = isError ? parseQueryError(error) : null;
  if (isError && error) {
    logQueryError('HomeFeedPage', error);
  }

  // Rank and select top properties
  const rankedProperties = allProperties 
    ? rankProperties(allProperties, viewedProperties, favoriteProperties).slice(0, 10)
    : [];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Banner with Logo */}
      <div className="mb-8 overflow-hidden rounded-2xl">
        <div className="relative">
          <img
            src="/assets/generated/delhi-hero-banner.dim_1600x600.png"
            alt="Delhi cityscape"
            className="w-full h-48 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-background/20 flex items-center justify-center">
            <div className="text-center px-4">
              <div className="mb-4 flex justify-center">
                <img 
                  src="/assets/generated/citiviser-logo.dim_512x512.svg" 
                  alt="Citiviser" 
                  className="h-16 w-16 drop-shadow-lg"
                />
              </div>
              <h1 className="mb-2 text-4xl font-bold tracking-tight text-foreground drop-shadow-lg">
                Your Personalized Feed
              </h1>
              <p className="text-lg text-foreground/90 drop-shadow">
                Discover stays and event spaces curated for you
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ranking Explanation */}
      <div className="mb-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-foreground mb-1">Smart Recommendations</h3>
            <p className="text-sm text-muted-foreground">
              Properties are ranked using on-device personalization based on verification status, listing recency, 
              seasonal trends for Delhi, and your browsing patterns. No external AI services are used.
            </p>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-muted-foreground">Loading your personalized feed...</p>
          </div>
        </div>
      )}

      {/* Error State */}
      {isError && errorDetails && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-8">
          <div className="flex flex-col items-center text-center">
            <div className="mb-4 inline-flex rounded-full bg-destructive/20 p-4">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">
              {errorDetails.isTransient ? 'Connection Issue' : 'Error Loading Feed'}
            </h3>
            <p className="mb-6 text-muted-foreground max-w-md">
              {errorDetails.userMessage}
            </p>
            <Button
              onClick={handleRetry}
              disabled={isFetching}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
              {isFetching ? 'Retrying...' : 'Retry'}
            </Button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && rankedProperties.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <div className="mb-4 inline-flex rounded-full bg-muted p-4">
            <TrendingUp className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-xl font-semibold text-foreground">No properties available yet</h3>
          <p className="text-muted-foreground">
            Check back soon for personalized recommendations based on your preferences.
          </p>
        </div>
      )}

      {/* Properties Grid */}
      {!isLoading && !isError && rankedProperties.length > 0 && (
        <>
          <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="h-4 w-4" />
            <span>Showing {rankedProperties.length} recommended {rankedProperties.length === 1 ? 'property' : 'properties'}</span>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {rankedProperties.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onClick={() => navigate({ to: `/property/${property.id}` })}
                formatPrice={formatPrice}
                getStatusBadgeVariant={getStatusBadgeVariant}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

interface PropertyCardProps {
  property: PropertyView;
  onClick: () => void;
  formatPrice: (amount: bigint, currency: string) => string;
  getStatusBadgeVariant: (status: string) => "default" | "secondary" | "destructive" | "outline";
}

function PropertyCard({ property, onClick, formatPrice, getStatusBadgeVariant }: PropertyCardProps) {
  return (
    <button
      onClick={onClick}
      className="group overflow-hidden rounded-lg border border-border bg-card text-left transition-all hover:border-primary/50 hover:shadow-lg"
    >
      {/* Image */}
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {property.images && property.images.length > 0 ? (
          <img
            src={property.images[0]}
            alt={property.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <img
            src="/assets/generated/property-placeholder.dim_1200x675.png"
            alt={property.name}
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute right-2 top-2">
          <Badge variant={getStatusBadgeVariant(property.status.status)}>
            {property.status.status}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="mb-2 text-lg font-semibold text-foreground line-clamp-1">
          {property.name}
        </h3>
        
        <p className="mb-3 text-sm text-muted-foreground line-clamp-2">
          {property.description}
        </p>

        <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span className="line-clamp-1">
            {property.location.city}, {property.location.country}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <div className="flex items-center gap-1 text-lg font-bold text-primary">
            <IndianRupee className="h-5 w-5" />
            <span>{formatPrice(property.price.amount, property.price.currency)}</span>
          </div>
          <span className="text-sm text-muted-foreground">per {property._type === 'stay' ? 'night' : 'event'}</span>
        </div>
      </div>
    </button>
  );
}
