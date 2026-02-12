import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetBookingById } from '../../features/bookings/api/bookingMutations';
import { CheckCircle, Calendar, IndianRupee, MapPin, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import StripePaymentCallToAction from '../../features/payments/components/StripePaymentCallToAction';

export default function BookingConfirmationPage() {
  const { id } = useParams({ from: '/booking/$id' });
  const navigate = useNavigate();
  const { data: booking, isLoading, isError, error } = useGetBookingById(id);

  const formatPrice = (amount: bigint, currency: string) => {
    const value = Number(amount) / 100;
    return `${currency} ${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status.toLowerCase()) {
      case 'confirmed':
        return 'default';
      case 'pending':
        return 'secondary';
      case 'cancelled':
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
          <p className="text-muted-foreground">Loading booking details...</p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-2xl rounded-lg border border-destructive/50 bg-destructive/10 p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold text-destructive">Failed to load booking</h2>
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

  if (!booking) {
    return null;
  }

  const currentStatus = booking.status[booking.status.length - 1];

  return (
    <div className="container mx-auto px-4 py-8">
      <button
        onClick={() => navigate({ to: '/browse' })}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Browse
      </button>

      <div className="mx-auto max-w-3xl">
        {/* Success Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex rounded-full bg-primary/10 p-4">
            <CheckCircle className="h-12 w-12 text-primary" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-foreground">Booking Confirmed!</h1>
          <p className="text-muted-foreground">
            Your booking has been successfully created. You can view all booking details on this page.
          </p>
        </div>

        {/* Booking Details Card */}
        <div className="mb-6 rounded-lg border border-border bg-card p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-foreground">Booking Details</h2>
            <Badge variant={getStatusBadgeVariant(currentStatus.status)}>
              {currentStatus.status}
            </Badge>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-muted-foreground">Booking ID:</span>
              <span className="font-mono text-sm font-medium text-foreground">{booking.id}</span>
            </div>

            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-muted-foreground">Guest Name:</span>
              <span className="font-medium text-foreground">{booking.customerName}</span>
            </div>

            {booking.property && (
              <div className="flex justify-between border-b border-border pb-3">
                <span className="text-muted-foreground">Property:</span>
                <div className="text-right">
                  <div className="font-medium text-foreground">{booking.property.name}</div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-3 w-3" />
                    <span>{booking.property.location.city}</span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-muted-foreground">Booking Type:</span>
              <span className="font-medium text-foreground capitalize">{booking.bookingType}</span>
            </div>

            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-muted-foreground">Start:</span>
              <div className="flex items-center gap-2 font-medium text-foreground">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(booking.startTime)}</span>
              </div>
            </div>

            <div className="flex justify-between border-b border-border pb-3">
              <span className="text-muted-foreground">End:</span>
              <div className="flex items-center gap-2 font-medium text-foreground">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(booking.endTime)}</span>
              </div>
            </div>

            <div className="flex justify-between pt-2">
              <span className="text-lg font-semibold text-foreground">Total Amount:</span>
              <div className="flex items-center gap-1 text-2xl font-bold text-primary">
                <IndianRupee className="h-6 w-6" />
                <span>{formatPrice(booking.amount.amount, booking.amount.currency)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Section */}
        <StripePaymentCallToAction bookingId={booking.id} amount={Number(booking.amount.amount)} />

        {/* Status History */}
        {booking.status.length > 1 && (
          <div className="mt-6 rounded-lg border border-border bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Status History</h3>
            <div className="space-y-3">
              {booking.status.map((status, index) => (
                <div key={index} className="flex items-start gap-3 text-sm">
                  <div className="mt-1 h-2 w-2 rounded-full bg-primary flex-shrink-0"></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground capitalize">{status.status}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(status.timestamp)}
                      </span>
                    </div>
                    {status.comments && (
                      <p className="mt-1 text-muted-foreground">{status.comments}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={() => navigate({ to: '/browse' })}
            className="rounded-full border-2 border-primary bg-transparent px-6 py-2 font-medium text-primary transition-colors hover:bg-primary/10"
          >
            Browse More Properties
          </button>
          <button
            onClick={() => navigate({ to: '/feed' })}
            className="rounded-full bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            View Home Feed
          </button>
        </div>
      </div>
    </div>
  );
}
