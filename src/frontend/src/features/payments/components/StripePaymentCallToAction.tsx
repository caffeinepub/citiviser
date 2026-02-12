import { useStripeConfigurationStatus } from '../useStripeConfigurationStatus';
import { useCreateCheckoutSession } from '../useCreateCheckoutSession';
import { ShoppingItem } from '../../../backend';
import { Button } from '@/components/ui/button';
import { CreditCard, AlertCircle } from 'lucide-react';

interface StripePaymentCallToActionProps {
  bookingId: string;
  amount: number; // Amount in cents
}

export default function StripePaymentCallToAction({ bookingId, amount }: StripePaymentCallToActionProps) {
  const { data: isConfigured, isLoading: configLoading } = useStripeConfigurationStatus();
  const createCheckoutSession = useCreateCheckoutSession();

  const handlePayment = async () => {
    try {
      const items: ShoppingItem[] = [
        {
          productName: `Booking ${bookingId}`,
          productDescription: 'Property booking payment',
          priceInCents: BigInt(amount),
          currency: 'INR',
          quantity: BigInt(1),
        },
      ];

      const session = await createCheckoutSession.mutateAsync(items);
      if (!session?.url) {
        throw new Error('Stripe session missing url');
      }
      
      // Redirect to Stripe checkout
      window.location.href = session.url;
    } catch (error) {
      console.error('Payment initiation failed:', error);
    }
  };

  if (configLoading) {
    return (
      <div className="rounded-lg border border-border bg-card p-6">
        <div className="flex items-center justify-center">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
          <span className="ml-2 text-sm text-muted-foreground">Checking payment options...</span>
        </div>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <div className="rounded-lg border border-border bg-muted p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-foreground mb-1">Payment Not Yet Available</h3>
            <p className="text-sm text-muted-foreground">
              Online payment processing is not configured yet. Your booking has been confirmed and you can proceed with offline payment arrangements.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-primary/20 bg-primary/5 p-6">
      <h3 className="mb-3 text-lg font-semibold text-foreground">Complete Your Payment</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        Secure your booking by completing the payment through Stripe.
      </p>
      
      {createCheckoutSession.isError && (
        <div className="mb-4 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {createCheckoutSession.error instanceof Error 
            ? createCheckoutSession.error.message 
            : 'Failed to initiate payment. Please try again.'}
        </div>
      )}

      <Button
        onClick={handlePayment}
        disabled={createCheckoutSession.isPending}
        className="w-full"
        size="lg"
      >
        {createCheckoutSession.isPending ? (
          <>
            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
            Processing...
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-5 w-5" />
            Pay with Stripe
          </>
        )}
      </Button>
    </div>
  );
}
