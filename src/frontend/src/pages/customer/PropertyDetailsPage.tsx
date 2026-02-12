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
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { recordView } = useLocalInteractions();
  
  // Get params from current route - TanStack Router will provide the correct params
  const params = useParams({ strict: false });
  const id = params.id as string | undefined;

  const { data: property, isLoading, isError, error } = useGetPropertyById(id || '');
  const [showBookingFlow, setShowBookingFlow] = useState(false);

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

            <div className="mb-6">
              <h2 className="mb-3 text-xl font-semibold text-foreground">Description</h2>
              <p className="text-muted-foreground leading-relaxed">{property.description}</p>
            </div>

            <div className="mb-6">
              <h2 className="mb-3 text-xl font-semibold text-foreground">Location Details</h2>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">Type:</span>
                  <span className="text-muted-foreground">{property.location._type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">City:</span>
                  <span className="text-muted-foreground">{property.location.city}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">Country:</span>
                  <span className="text-muted-foreground">{property.location.country}</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-xl font-semibold text-foreground">Verification Status</h2>
              <div className="rounded-lg border border-border bg-muted p-4">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant={getStatusBadgeVariant(property.status.status)}>
                    {property.status.status}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(property.status.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">{property.status.comments}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-8 rounded-lg border border-border bg-card p-6">
            <div className="mb-6">
              <div className="mb-2 flex items-baseline gap-2">
                <div className="flex items-center gap-1 text-3xl font-bold text-primary">
                  <IndianRupee className="h-6 w-6" />
                  <span>{formatPrice(property.price.amount, property.price.currency)}</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  per {property._type === 'stay' ? 'night' : 'event'}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {property.price.currency} currency
              </p>
            </div>

            {identity ? (
              <button
                onClick={() => setShowBookingFlow(true)}
                className="w-full rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Book Now
              </button>
            ) : (
              <div className="rounded-lg border border-border bg-muted p-4 text-center">
                <p className="mb-3 text-sm text-muted-foreground">
                  Sign in to book this property
                </p>
                <button
                  onClick={() => navigate({ to: '/' })}
                  className="w-full rounded-full bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Sign In
                </button>
              </div>
            )}

            <div className="mt-6 space-y-3 border-t border-border pt-6">
              <h3 className="font-semibold text-foreground">Property Highlights</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0"></span>
                  <span>Verified {property.status.status === 'verified' ? '✓' : 'status pending'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0"></span>
                  <span>Located in {property.location.city}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0"></span>
                  <span>Perfect for {property._type === 'stay' ? 'stays' : 'events'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Flow Dialog */}
      {showBookingFlow && property && (
        <BookingFlow property={property} onClose={() => setShowBookingFlow(false)} />
      )}
    </div>
  );
}
