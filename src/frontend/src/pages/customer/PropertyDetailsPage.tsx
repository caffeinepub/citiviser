import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetPropertyById } from '../../features/properties/api/propertyQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { MapPin, Calendar, IndianRupee, ArrowLeft, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { useState, useEffect } from 'react';
import BookingFlow from '../../features/bookings/components/BookingFlow';
import { useLocalInteractions } from '../../features/feed/useLocalInteractions';

export default function PropertyDetailsPage() {
  const { id } = useParams({ from: '/property/$id' });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: property, isLoading, isError, error } = useGetPropertyById(id);
  const [showBookingFlow, setShowBookingFlow] = useState(false);
  const { recordView } = useLocalInteractions();

  // Record view when property loads
  useEffect(() => {
    if (property && id) {
      recordView(id);
    }
  }, [property, id, recordView]);

  const formatPrice = (amount: bigint, currency: string) => {
    const value = Number(amount) / 100;
    return `${currency} ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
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

  if (isLoading) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-12">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground">Loading property details...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-2xl rounded-lg border border-destructive/50 bg-destructive/10 p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold text-destructive">Failed to load property</h2>
          <p className="mb-6 text-destructive/80">
            {error instanceof Error ? error.message : 'Please try again later.'}
          </p>
          <button
            onClick={() => navigate({ to: '/browse' })}
            className="rounded-full bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  if (!property) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate({ to: '/browse' })}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse
      </button>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Image Carousel */}
          {property.images && property.images.length > 0 ? (
            <div className="mb-6 overflow-hidden rounded-lg border border-border">
              <Carousel className="w-full">
                <CarouselContent>
                  {property.images.map((image, index) => (
                    <CarouselItem key={index}>
                      <div className="aspect-video w-full overflow-hidden bg-muted">
                        <img
                          src={image}
                          alt={`${property.name} - Image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {property.images.length > 1 && (
                  <>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                  </>
                )}
              </Carousel>
            </div>
          ) : (
            <div className="mb-6 aspect-video overflow-hidden rounded-lg border border-border bg-muted">
              <img
                src="/assets/generated/property-placeholder.dim_1200x675.png"
                alt={property.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          {/* Property Info */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h1 className="mb-2 text-3xl font-bold text-foreground">{property.name}</h1>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>
                    {property.location.city}, {property.location.country}
                  </span>
                </div>
              </div>
              <Badge variant={getStatusBadgeVariant(property.status.status)}>
                {property.status.status}
              </Badge>
            </div>

            <div className="mb-6 flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span className="capitalize">{property._type}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Listed {formatDate(property.createdAt)}</span>
              </div>
            </div>

            <div className="border-t border-border pt-6">
              <h2 className="mb-3 text-xl font-semibold text-foreground">Description</h2>
              <p className="whitespace-pre-wrap text-muted-foreground">{property.description}</p>
            </div>

            {property.location.coordinates && (
              <div className="mt-6 border-t border-border pt-6">
                <h2 className="mb-3 text-xl font-semibold text-foreground">Location Details</h2>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="font-medium text-foreground">{property.location._type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Coordinates:</span>
                    <span className="font-medium text-foreground">
                      {property.location.coordinates.lat.toFixed(6)}, {property.location.coordinates.long.toFixed(6)}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-20 rounded-lg border border-border bg-card p-6">
            <div className="mb-6">
              <div className="mb-2 text-sm text-muted-foreground">Price</div>
              <div className="flex items-baseline gap-2">
                <div className="flex items-center gap-1 text-3xl font-bold text-primary">
                  <IndianRupee className="h-6 w-6" />
                  <span>{formatPrice(property.price.amount, property.price.currency)}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  per {property._type === 'stay' ? 'night' : 'event'}
                </span>
              </div>
            </div>

            {identity ? (
              <button
                onClick={() => setShowBookingFlow(true)}
                className="mb-4 w-full rounded-md bg-primary px-4 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Book Now
              </button>
            ) : (
              <div className="mb-4 rounded-md border border-border bg-muted p-4 text-center">
                <p className="text-sm text-muted-foreground mb-2">
                  Please sign in to book this property
                </p>
                <button
                  onClick={() => navigate({ to: '/' })}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Sign In
                </button>
              </div>
            )}

            <div className="rounded-lg bg-muted p-4">
              <h3 className="mb-2 text-sm font-semibold text-foreground">Verification Status</h3>
              <p className="mb-2 text-sm text-muted-foreground">{property.status.comments}</p>
              <p className="text-xs text-muted-foreground">
                Updated {formatDate(property.status.timestamp)}
              </p>
            </div>

            <div className="mt-6 border-t border-border pt-6">
              <h3 className="mb-3 text-sm font-semibold text-foreground">Property Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Property ID:</span>
                  <span className="font-mono text-xs text-foreground">{property.id.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last Updated:</span>
                  <span className="text-foreground">{formatDate(property.updatedAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Flow Dialog */}
      {showBookingFlow && property && (
        <BookingFlow
          property={property}
          onClose={() => setShowBookingFlow(false)}
        />
      )}
    </div>
  );
}
