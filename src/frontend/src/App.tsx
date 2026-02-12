import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserRole } from './features/auth/api/roleQueries';
import MyPropertiesPage from './pages/partner/MyPropertiesPage';
import PropertyEditorPage from './pages/partner/PropertyEditorPage';
import PartnerDashboardPage from './pages/partner/PartnerDashboardPage';
import BrowseListingsPage from './pages/customer/BrowseListingsPage';
import PropertyDetailsPage from './pages/customer/PropertyDetailsPage';
import HomeFeedPage from './pages/customer/HomeFeedPage';
import BookingConfirmationPage from './pages/customer/BookingConfirmationPage';
import PaymentSuccessPage from './pages/payment/PaymentSuccessPage';
import PaymentFailurePage from './pages/payment/PaymentFailurePage';
import RoleSetup from './features/auth/components/RoleSetup';
import Header from './components/Header';
import Footer from './components/Footer';
import LoginButton from './features/auth/components/LoginButton';
import { Building2, Search, MapPin, Home } from 'lucide-react';
import { useEffect } from 'react';

function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userRole, isLoading: roleLoading, isFetched } = useGetCallerUserRole();

  // Auto-redirect to role setup if logged in but no role assigned
  useEffect(() => {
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

  // Signed out state
  if (!identity) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
          {/* Hero Section with Delhi Banner and Logo */}
          <div className="mb-12 overflow-hidden rounded-2xl">
            <div className="relative">
              <img
                src="/assets/generated/delhi-hero-banner.dim_1600x600.png"
                alt="Delhi cityscape"
                className="w-full h-64 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-background/20 flex items-center justify-center">
                <div className="text-center px-4">
                  <div className="mb-6 flex justify-center">
                    <img 
                      src="/assets/generated/citiviser-logo.dim_512x512.svg" 
                      alt="Citiviser" 
                      className="h-24 w-24 drop-shadow-lg"
                    />
                  </div>
                  <h1 className="mb-4 text-5xl font-bold tracking-tight text-foreground md:text-6xl drop-shadow-lg">
                    Welcome to <span className="text-primary">Citiviser</span>
                  </h1>
                  <p className="mb-6 text-xl text-foreground/90 md:text-2xl drop-shadow">
                    Your trusted marketplace for booking stays and event spaces in Delhi
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-4 mb-12 sm:flex-row sm:justify-center">
            <LoginButton />
            <button
              onClick={() => navigate({ to: '/browse' })}
              className="inline-flex items-center gap-2 rounded-full border-2 border-primary bg-transparent px-8 py-3 font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Search className="h-5 w-5" />
              Browse Listings
            </button>
          </div>

          {/* Features Grid */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-8">
              <div className="mb-4 inline-flex rounded-full bg-primary/10 p-3">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">For Customers</h3>
              <p className="text-muted-foreground">
                Discover and book unique stays and event spaces across Delhi. Browse verified properties with transparent pricing.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-card p-8">
              <div className="mb-4 inline-flex rounded-full bg-accent/10 p-3">
                <Building2 className="h-6 w-6 text-accent" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">For Partners</h3>
              <p className="text-muted-foreground">
                List your properties and reach customers looking for stays and event venues. Manage your listings with ease.
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="mt-12 rounded-lg border border-border bg-muted/50 p-8 text-center">
            <h2 className="mb-3 text-2xl font-bold text-foreground">Ready to get started?</h2>
            <p className="mb-6 text-muted-foreground">
              Sign in with Internet Identity to browse listings or list your properties
            </p>
            <LoginButton />
          </div>
        </div>
      </div>
    );
  }

  // Signed in with user role (both customers and partners have UserRole.user)
  // Show a welcome screen with options for both customer and partner features
  if (userRole === 'user') {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
              Welcome to Citiviser!
            </h1>
            <p className="text-lg text-muted-foreground">
              Explore properties or manage your listings
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <button
              onClick={() => navigate({ to: '/feed' })}
              className="group rounded-lg border-2 border-primary bg-primary/5 p-8 text-left transition-all hover:bg-primary/10"
            >
              <div className="mb-4 inline-flex rounded-full bg-primary/10 p-3 transition-colors group-hover:bg-primary/20">
                <Home className="h-8 w-8 text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Home Feed</h3>
              <p className="text-muted-foreground">
                View personalized property recommendations
              </p>
            </button>

            <button
              onClick={() => navigate({ to: '/browse' })}
              className="group rounded-lg border-2 border-border bg-card p-8 text-left transition-all hover:border-primary/50 hover:bg-card/80"
            >
              <div className="mb-4 inline-flex rounded-full bg-muted p-3 transition-colors group-hover:bg-primary/10">
                <Search className="h-8 w-8 text-muted-foreground transition-colors group-hover:text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Browse Listings</h3>
              <p className="text-muted-foreground">
                Search and filter all available properties
              </p>
            </button>

            <button
              onClick={() => navigate({ to: '/partner/dashboard' })}
              className="group rounded-lg border-2 border-border bg-card p-8 text-left transition-all hover:border-primary/50 hover:bg-card/80"
            >
              <div className="mb-4 inline-flex rounded-full bg-muted p-3 transition-colors group-hover:bg-primary/10">
                <Building2 className="h-8 w-8 text-muted-foreground transition-colors group-hover:text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">Partner Dashboard</h3>
              <p className="text-muted-foreground">
                View metrics and manage bookings
              </p>
            </button>

            <button
              onClick={() => navigate({ to: '/partner/properties' })}
              className="group rounded-lg border-2 border-border bg-card p-8 text-left transition-all hover:border-primary/50 hover:bg-card/80"
            >
              <div className="mb-4 inline-flex rounded-full bg-muted p-3 transition-colors group-hover:bg-primary/10">
                <MapPin className="h-8 w-8 text-muted-foreground transition-colors group-hover:text-primary" />
              </div>
              <h3 className="mb-2 text-xl font-semibold text-foreground">My Properties</h3>
              <p className="text-muted-foreground">
                View and manage all your listings
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback (should not reach here due to auto-redirect)
  return null;
}

const rootRoute = createRootRoute({
  component: Layout,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const roleSetupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/setup-role',
  component: RoleSetup,
});

const feedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/feed',
  component: HomeFeedPage,
});

const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/browse',
  component: BrowseListingsPage,
});

// New public listing route (preferred)
const listingDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/listing/$id',
  component: PropertyDetailsPage,
});

// Legacy property route (backward compatible)
const propertyDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/property/$id',
  component: PropertyDetailsPage,
});

const bookingConfirmationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/booking/$id',
  component: BookingConfirmationPage,
});

const paymentSuccessRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-success',
  component: PaymentSuccessPage,
});

const paymentFailureRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/payment-failure',
  component: PaymentFailurePage,
});

const partnerDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/partner/dashboard',
  component: PartnerDashboardPage,
});

const partnerPropertiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/partner/properties',
  component: MyPropertiesPage,
});

const partnerPropertyNewRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/partner/properties/new',
  component: () => <PropertyEditorPage mode="create" />,
});

const partnerPropertyEditRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/partner/properties/$id/edit',
  component: () => <PropertyEditorPage mode="edit" />,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  roleSetupRoute,
  feedRoute,
  browseRoute,
  listingDetailsRoute,
  propertyDetailsRoute,
  bookingConfirmationRoute,
  paymentSuccessRoute,
  paymentFailureRoute,
  partnerDashboardRoute,
  partnerPropertiesRoute,
  partnerPropertyNewRoute,
  partnerPropertyEditRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
