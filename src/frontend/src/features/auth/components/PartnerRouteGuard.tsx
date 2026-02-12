import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../../hooks/useInternetIdentity';
import { useGetCallerUserRole } from '../api/roleQueries';
import { useEffect } from 'react';
import { Building2, LogIn } from 'lucide-react';

interface PartnerRouteGuardProps {
  children: React.ReactNode;
}

export default function PartnerRouteGuard({ children }: PartnerRouteGuardProps) {
  const navigate = useNavigate();
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userRole, isLoading: roleLoading, isFetched } = useGetCallerUserRole();

  useEffect(() => {
    // Redirect to role setup if logged in but no role assigned
    if (identity && isFetched && userRole === 'guest') {
      navigate({ to: '/setup-role' });
    }
  }, [identity, isFetched, userRole, navigate]);

  if (isInitializing || (identity && roleLoading)) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-12">
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!identity) {
    return (
      <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-12">
        <div className="mx-auto max-w-md text-center">
          <div className="mb-6 inline-flex rounded-full bg-destructive/10 p-4">
            <LogIn className="h-12 w-12 text-destructive" />
          </div>
          <h2 className="mb-3 text-2xl font-bold text-foreground">Authentication Required</h2>
          <p className="mb-6 text-muted-foreground">
            Please sign in to access partner features and manage your properties.
          </p>
          <button
            onClick={() => navigate({ to: '/' })}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  // Authenticated with user role - allow access
  if (userRole === 'user') {
    return <>{children}</>;
  }

  // Guest role (should be redirected to setup by useEffect)
  return (
    <div className="container mx-auto flex min-h-[60vh] items-center justify-center px-4 py-12">
      <div className="text-center">
        <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto"></div>
        <p className="text-muted-foreground">Redirecting to role setup...</p>
      </div>
    </div>
  );
}
