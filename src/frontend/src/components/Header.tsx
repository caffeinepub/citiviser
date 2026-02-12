import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserRole } from '../features/auth/api/roleQueries';
import LoginButton from '../features/auth/components/LoginButton';
import { Building2, Search, Home, LayoutDashboard } from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: userRole } = useGetCallerUserRole();

  // All authenticated users with UserRole.user can access all features
  const isAuthenticated = identity && userRole === 'user';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <button
          onClick={() => navigate({ to: '/' })}
          className="flex items-center gap-2 text-xl font-bold text-primary transition-colors hover:text-primary/80"
        >
          <img 
            src="/assets/generated/citiviser-logo.dim_512x512.svg" 
            alt="Citiviser" 
            className="h-8 w-8"
          />
          <span>Citiviser</span>
        </button>

        <nav className="flex items-center gap-6">
          {isAuthenticated && (
            <>
              <button
                onClick={() => navigate({ to: '/feed' })}
                className="flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Home</span>
              </button>
              <button
                onClick={() => navigate({ to: '/partner/dashboard' })}
                className="flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
              <button
                onClick={() => navigate({ to: '/partner/properties' })}
                className="flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
              >
                <Building2 className="h-4 w-4" />
                <span className="hidden sm:inline">Properties</span>
              </button>
            </>
          )}
          <button
            onClick={() => navigate({ to: '/browse' })}
            className="flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-primary"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Browse</span>
          </button>
          <LoginButton />
        </nav>
      </div>
    </header>
  );
}
