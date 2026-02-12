import { useNavigate } from '@tanstack/react-router';
import { useListMyProperties } from '../../features/properties/api/propertyQueries';
import { useListBookingsByPartner } from '../../features/bookings/api/bookingMutations';
import PartnerRouteGuard from '../../features/auth/components/PartnerRouteGuard';
import { Building2, Calendar, TrendingUp, Clock, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function PartnerDashboardContent() {
  const navigate = useNavigate();
  const { data: properties, isLoading: propertiesLoading } = useListMyProperties();
  const { data: bookings, isLoading: bookingsLoading } = useListBookingsByPartner();

  const formatDate = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'short', 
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

  // Calculate metrics
  const totalProperties = properties?.length || 0;
  const totalBookings = bookings?.length || 0;
  const pendingBookings = bookings?.filter(b => b.status[b.status.length - 1].status.toLowerCase() === 'pending').length || 0;
  const confirmedBookings = bookings?.filter(b => b.status[b.status.length - 1].status.toLowerCase() === 'confirmed').length || 0;

  const isLoading = propertiesLoading || bookingsLoading;

  if (isLoading) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-12">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold text-foreground md:text-4xl">
          Partner Dashboard
        </h1>
        <p className="text-muted-foreground">
          Manage your properties and track bookings
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Properties
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalProperties}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Bookings
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">{totalBookings}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">{pendingBookings}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Confirmed
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{confirmedBookings}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <button
          onClick={() => navigate({ to: '/partner/properties' })}
          className="group rounded-lg border-2 border-border bg-card p-6 text-left transition-all hover:border-primary/50 hover:bg-card/80"
        >
          <div className="mb-3 inline-flex rounded-full bg-primary/10 p-3">
            <Building2 className="h-6 w-6 text-primary" />
          </div>
          <h3 className="mb-1 text-lg font-semibold text-foreground">Manage Properties</h3>
          <p className="text-sm text-muted-foreground">
            View and edit your property listings
          </p>
        </button>

        <button
          onClick={() => navigate({ to: '/partner/properties/new' })}
          className="group rounded-lg border-2 border-primary bg-primary/5 p-6 text-left transition-all hover:bg-primary/10"
        >
          <div className="mb-3 inline-flex rounded-full bg-primary/10 p-3">
            <TrendingUp className="h-6 w-6 text-primary" />
          </div>
          <h3 className="mb-1 text-lg font-semibold text-foreground">Add New Property</h3>
          <p className="text-sm text-muted-foreground">
            List a new stay or event space
          </p>
        </button>
      </div>

      {/* Recent Bookings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {bookings && bookings.length > 0 ? (
            <div className="space-y-4">
              {bookings.slice(0, 10).map((booking) => {
                const currentStatus = booking.status[booking.status.length - 1];
                return (
                  <div
                    key={booking.id}
                    className="flex items-start justify-between rounded-lg border border-border bg-muted/30 p-4"
                  >
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{booking.customerName}</span>
                        <Badge variant={getStatusBadgeVariant(currentStatus.status)}>
                          {currentStatus.status}
                        </Badge>
                      </div>
                      {booking.property && (
                        <p className="mb-1 text-sm text-muted-foreground">
                          Property: {booking.property.name}
                        </p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Start: {formatDate(booking.startTime)}</span>
                        <span>End: {formatDate(booking.endTime)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-xs text-muted-foreground">
                        #{booking.id.slice(0, 8)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg bg-muted p-8 text-center">
              <Calendar className="mx-auto mb-3 h-12 w-12 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                No bookings yet. Your bookings will appear here once customers start booking your properties.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PartnerDashboardPage() {
  return (
    <PartnerRouteGuard>
      <PartnerDashboardContent />
    </PartnerRouteGuard>
  );
}
