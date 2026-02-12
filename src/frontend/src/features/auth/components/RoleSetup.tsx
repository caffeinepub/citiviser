import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../../hooks/useInternetIdentity';
import { useAssignMyUserRole } from '../api/roleQueries';
import { UserRole } from '../../../backend';
import { Building2, User } from 'lucide-react';
import { extractErrorMessage } from '../../../utils/queryErrors';

export default function RoleSetup() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const assignRole = useAssignMyUserRole();
  const [selectedRole, setSelectedRole] = useState<'customer' | 'partner' | null>(null);

  if (!identity) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-12">
        <div className="text-center">
          <p className="text-muted-foreground">Please sign in to continue</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!selectedRole || !identity) return;

    try {
      // Both customer and partner are assigned UserRole.user
      // The differentiation is handled in the UI layer
      await assignRole.mutateAsync(UserRole.user);

      if (selectedRole === 'partner') {
        navigate({ to: '/partner/properties' });
      } else {
        navigate({ to: '/browse' });
      }
    } catch (error) {
      // Error is already logged by the mutation's onError handler
      // UI will display the error message below
    }
  };

  const errorMessage = assignRole.isError 
    ? extractErrorMessage(assignRole.error)
    : null;

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="mb-3 text-3xl font-bold text-foreground">Choose Your Role</h1>
          <p className="text-muted-foreground">
            Select how you want to use Citiviser. You can always browse listings regardless of your choice.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <button
            onClick={() => setSelectedRole('customer')}
            className={`flex flex-col items-center gap-4 rounded-lg border-2 p-8 transition-all ${
              selectedRole === 'customer'
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/50'
            }`}
          >
            <div className={`rounded-full p-4 ${
              selectedRole === 'customer' ? 'bg-primary/10' : 'bg-muted'
            }`}>
              <User className={`h-8 w-8 ${
                selectedRole === 'customer' ? 'text-primary' : 'text-muted-foreground'
              }`} />
            </div>
            <div className="text-center">
              <h3 className="mb-2 text-lg font-semibold">Customer</h3>
              <p className="text-sm text-muted-foreground">
                I want to browse and book stays and event spaces in Delhi
              </p>
            </div>
          </button>

          <button
            onClick={() => setSelectedRole('partner')}
            className={`flex flex-col items-center gap-4 rounded-lg border-2 p-8 transition-all ${
              selectedRole === 'partner'
                ? 'border-primary bg-primary/5'
                : 'border-border bg-card hover:border-primary/50'
            }`}
          >
            <div className={`rounded-full p-4 ${
              selectedRole === 'partner' ? 'bg-primary/10' : 'bg-muted'
            }`}>
              <Building2 className={`h-8 w-8 ${
                selectedRole === 'partner' ? 'text-primary' : 'text-muted-foreground'
              }`} />
            </div>
            <div className="text-center">
              <h3 className="mb-2 text-lg font-semibold">Partner</h3>
              <p className="text-sm text-muted-foreground">
                I want to list and manage my properties (stays or event spaces)
              </p>
            </div>
          </button>
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={handleSubmit}
            disabled={!selectedRole || assignRole.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {assignRole.isPending ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
                <span>Setting up...</span>
              </>
            ) : (
              <span>Continue</span>
            )}
          </button>
        </div>

        {errorMessage && (
          <div className="mt-4 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-center">
            <p className="text-sm text-destructive">
              {errorMessage}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
