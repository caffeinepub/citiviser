import { useNavigate, useParams } from '@tanstack/react-router';
import { useGetPropertyById, useCreateProperty, useUpdateProperty } from '../../features/properties/api/propertyQueries';
import PartnerRouteGuard from '../../features/auth/components/PartnerRouteGuard';
import PropertyForm from '../../features/properties/components/PropertyForm';
import { PropertyFormData, formDataToBackend, backendToFormData } from '../../features/properties/types';
import { ArrowLeft, AlertCircle } from 'lucide-react';

interface PropertyEditorPageProps {
  mode: 'create' | 'edit';
}

function PropertyEditorContent({ mode }: PropertyEditorPageProps) {
  const navigate = useNavigate();
  const params = useParams({ strict: false });
  const propertyId = params.id as string | undefined;

  const { data: property, isLoading, error } = useGetPropertyById(propertyId || '');
  const createProperty = useCreateProperty();
  const updateProperty = useUpdateProperty();

  const handleSubmit = async (formData: PropertyFormData) => {
    try {
      const backendData = formDataToBackend(formData);

      if (mode === 'create') {
        await createProperty.mutateAsync(backendData);
      } else if (propertyId) {
        await updateProperty.mutateAsync({
          id: propertyId,
          ...backendData,
        });
      }

      navigate({ to: '/partner/properties' });
    } catch (error) {
      console.error('Failed to save property:', error);
      alert('Failed to save property. Please try again.');
    }
  };

  const handleCancel = () => {
    navigate({ to: '/partner/properties' });
  };

  if (mode === 'edit' && isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
            <p className="text-muted-foreground">Loading property...</p>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'edit' && error) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex min-h-[40vh] items-center justify-center">
          <div className="text-center">
            <div className="mb-4 inline-flex rounded-full bg-destructive/10 p-4">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <h2 className="mb-2 text-xl font-semibold text-foreground">Failed to load property</h2>
            <p className="mb-6 text-muted-foreground">{(error as Error).message}</p>
            <button
              onClick={handleCancel}
              className="rounded-full bg-primary px-6 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Back to Properties
            </button>
          </div>
        </div>
      </div>
    );
  }

  const initialData = mode === 'edit' && property ? backendToFormData(property) : undefined;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <button
          onClick={handleCancel}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Properties
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">
            {mode === 'create' ? 'Add New Property' : 'Edit Property'}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {mode === 'create'
              ? 'Fill in the details to list your property'
              : 'Update your property information'}
          </p>
        </div>

        <div className="rounded-lg border border-border bg-card p-6">
          <PropertyForm
            initialData={initialData}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={createProperty.isPending || updateProperty.isPending}
          />
        </div>
      </div>
    </div>
  );
}

export default function PropertyEditorPage({ mode }: PropertyEditorPageProps) {
  return (
    <PartnerRouteGuard>
      <PropertyEditorContent mode={mode} />
    </PartnerRouteGuard>
  );
}
