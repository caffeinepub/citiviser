import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetFilteredProperties } from '../../features/properties/api/propertyQueries';
import { PropertyView } from '../../backend';
import { MapPin, IndianRupee, Search, Filter, AlertCircle, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { parseQueryError, logQueryError } from '../../utils/queryErrors';

export default function BrowseListingsPage() {
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [priceMin, setPriceMin] = useState('0');
  const [priceMax, setPriceMax] = useState('1000000');
  const [propertyType, setPropertyType] = useState<'stay' | 'event'>('stay');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const { data: properties, isLoading, isError, error, refetch, isFetching } = useGetFilteredProperties(
    searchText,
    BigInt(Number(priceMin) * 100),
    BigInt(Number(priceMax) * 100),
    propertyType,
    verifiedOnly
  );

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
    logQueryError('BrowseListingsPage', error);
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-foreground md:text-4xl">
          Browse Properties in Delhi
        </h1>
        <p className="text-muted-foreground">
          Discover unique stays and event spaces across the city
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 rounded-lg border border-border bg-card p-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Filter className="h-4 w-4" />
          <span>Search & Filters</span>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="search" className="mb-2 block text-sm font-medium">
              Search
            </Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="search"
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search properties..."
                className="pl-10"
                disabled={isFetching}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="type" className="mb-2 block text-sm font-medium">
              Property Type
            </Label>
            <Select 
              value={propertyType} 
              onValueChange={(value) => setPropertyType(value as 'stay' | 'event')}
              disabled={isFetching}
            >
              <SelectTrigger id="type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="stay">Stays</SelectItem>
                <SelectItem value="event">Event Spaces</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="priceMin" className="mb-2 block text-sm font-medium">
              Min Price (INR)
            </Label>
            <Input
              id="priceMin"
              type="number"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              placeholder="0"
              min="0"
              disabled={isFetching}
            />
          </div>

          <div>
            <Label htmlFor="priceMax" className="mb-2 block text-sm font-medium">
              Max Price (INR)
            </Label>
            <Input
              id="priceMax"
              type="number"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              placeholder="1000000"
              min="0"
              disabled={isFetching}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Switch
            id="verified"
            checked={verifiedOnly}
            onCheckedChange={setVerifiedOnly}
            disabled={isFetching}
          />
          <Label htmlFor="verified" className="text-sm font-medium cursor-pointer">
            Show verified properties only
          </Label>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-muted-foreground">Loading properties...</p>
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
              {errorDetails.isTransient ? 'Connection Issue' : 'Error Loading Properties'}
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
      {!isLoading && !isError && properties && properties.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-12 text-center">
          <div className="mb-4 inline-flex rounded-full bg-muted p-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mb-2 text-xl font-semibold text-foreground">No properties found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search filters or check back later for new listings.
          </p>
        </div>
      )}

      {/* Properties Grid */}
      {!isLoading && !isError && properties && properties.length > 0 && (
        <>
          <div className="mb-4 text-sm text-muted-foreground">
            Found {properties.length} {properties.length === 1 ? 'property' : 'properties'}
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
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
