import { useNavigate } from '@tanstack/react-router';
import { CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentSuccessPage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-6 inline-flex rounded-full bg-primary/10 p-6">
          <CheckCircle className="h-16 w-16 text-primary" />
        </div>
        
        <h1 className="mb-4 text-4xl font-bold text-foreground">Payment Successful!</h1>
        
        <p className="mb-8 text-lg text-muted-foreground">
          Your payment has been processed successfully. Thank you for your booking!
        </p>

        <div className="rounded-lg border border-border bg-card p-6 mb-8">
          <p className="text-sm text-muted-foreground">
            Your booking is confirmed. You can view your booking details and status on your booking confirmation page.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            onClick={() => navigate({ to: '/feed' })}
            size="lg"
          >
            View Home Feed
          </Button>
          <Button
            onClick={() => navigate({ to: '/browse' })}
            variant="outline"
            size="lg"
          >
            Browse More Properties
          </Button>
        </div>
      </div>
    </div>
  );
}
