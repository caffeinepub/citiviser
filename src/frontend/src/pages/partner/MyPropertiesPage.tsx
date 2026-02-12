import { useNavigate } from '@tanstack/react-router';
import { useListMyProperties, useDeleteProperty } from '../../features/properties/api/propertyQueries';
import PartnerRouteGuard from '../../features/auth/components/PartnerRouteGuard';
import PropertyCard from '../../features/properties/components/PropertyCard';
import { Plus, Building2, AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { parseQueryError, logQueryError } from '../../utils/queryErrors';

function MyPropertiesContent() {
  const navigate = useNavigate();
  const { data: properties, isLoading, error, refetch, isFetching } = useListMyProperties();
  const deleteProperty = useDeleteProperty();

  const handleEdit = (id: string) => {
    navigate({ to: `/partner/properties/${id}/edit` });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await deleteProperty.mutateAsync(id);
      } catch (error) {
        const errorDetails = parseQueryError(error);
        logQueryError('MyPropertiesPage:deleteProperty', error);
        alert(`Failed to delete property: ${errorDetails.userMessage}`);
      }
    }
  };

  const handleCreateNew = () => {
    navigate({ to: '/partner/properties/new' });
  };

  const handleRetry = () => {
    refetch();
  };

  // Parse error for user-friendly display
  const errorDetails = error ? parseQueryError(error) : null;
  if (error) {
    logQueryError('MyPropertiesPage', error);
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-muted-foreground">Loading your properties...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && errorDetails) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-8 max-w-md">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 inline-flex rounded-full bg-destructive/20 p-4">
                <AlertCircle className="h-8 w-8 text-destructive" />
              </div>
              <h2 className="mb-2 text-xl font-semibold text-foreground">
                {errorDetails.isTransient ? 'Connection Issue' : 'Failed to Load Properties'}
              </h2>
              <p className="mb-6 text-muted-foreground">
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
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Properties</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your property listings
          </p>
        </div>
        <Button
          onClick={handleCreateNew}
          className="inline-flex items-center gap-2"
        >
          <Plus className="h-5 w-5" />
          Add New Property
        </Button>
      </div>

      {!properties || properties.length === 0 ? (
        <div className="flex min-h-[40vh] items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30">
          <div className="text-center">
            <div className="mb-4 inline-flex rounded-full bg-primary/10 p-4">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 text-xl font-semibold text-foreground">No properties yet</h3>
            <p className="mb-6 text-muted-foreground">
              Get started by adding your first property listing
            </p>
            <Button
              onClick={handleCreateNew}
              className="inline-flex items-center gap-2"
            >
              <Plus className="h-5 w-5" />
              Add Your First Property
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyPropertiesPage() {
  return (
    <PartnerRouteGuard>
      <MyPropertiesContent />
    </PartnerRouteGuard>
  );
}
