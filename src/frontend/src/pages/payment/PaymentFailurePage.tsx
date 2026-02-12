import { useNavigate } from '@tanstack/react-router';
import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaymentFailurePage() {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mx-auto max-w-2xl text-center">
        <div className="mb-6 inline-flex rounded-full bg-destructive/10 p-6">
          <XCircle className="h-16 w-16 text-destructive" />
        </div>
        
        <h1 className="mb-4 text-4xl font-bold text-foreground">Payment Failed</h1>
        
        <p className="mb-8 text-lg text-muted-foreground">
          We couldn't process your payment. Your booking is still confirmed, but payment is pending.
        </p>

        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-6 mb-8">
          <p className="text-sm text-destructive">
            Please try again or contact support if the problem persists. Your booking remains active.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            onClick={() => navigate({ to: '/browse' })}
            size="lg"
          >
            Back to Browse
          </Button>
          <Button
            onClick={() => window.history.back()}
            variant="outline"
            size="lg"
          >
            Try Payment Again
          </Button>
        </div>
      </div>
    </div>
  );
}
