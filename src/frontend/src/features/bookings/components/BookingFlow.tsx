import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { PropertyView } from '../../../backend';
import { useCreateBooking } from '../api/bookingMutations';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, IndianRupee } from 'lucide-react';

interface BookingFlowProps {
  property: PropertyView;
  onClose: () => void;
}

export default function BookingFlow({ property, onClose }: BookingFlowProps) {
  const navigate = useNavigate();
  const createBooking = useCreateBooking();
  
  const [step, setStep] = useState<'details' | 'review'>('details');
  const [customerName, setCustomerName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const isStay = property._type === 'stay';

  const formatPrice = (amount: bigint) => {
    const value = Number(amount) / 100;
    return value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleSubmit = async () => {
    if (!customerName || !startDate || (!isStay && !startTime)) {
      return;
    }

    try {
      const startTimestamp = isStay
        ? BigInt(new Date(startDate).getTime() * 1000000)
        : BigInt(new Date(`${startDate}T${startTime}`).getTime() * 1000000);

      const endTimestamp = isStay && endDate
        ? BigInt(new Date(endDate).getTime() * 1000000)
        : !isStay && endTime
        ? BigInt(new Date(`${startDate}T${endTime}`).getTime() * 1000000)
        : startTimestamp + BigInt(24 * 60 * 60 * 1000000000); // Default 24 hours

      const bookingId = await createBooking.mutateAsync({
        propertyId: property.id,
        customerName,
        amount: property.price,
        bookingType: property._type,
        startTime: startTimestamp,
        endTime: endTimestamp,
      });

      onClose();
      navigate({ to: `/booking/${bookingId}` });
    } catch (error) {
      console.error('Booking failed:', error);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Book {property.name}</DialogTitle>
          <DialogDescription>
            {step === 'details' ? 'Enter your booking details' : 'Review your booking'}
          </DialogDescription>
        </DialogHeader>

        {step === 'details' && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="customerName">Your Name *</Label>
              <Input
                id="customerName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>

            {isStay ? (
              <>
                <div>
                  <Label htmlFor="startDate">Check-in Date *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="endDate">Check-out Date</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="pl-10"
                      min={startDate}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <Label htmlFor="eventDate">Event Date *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="eventDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startTime">Start Time *</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="startTime"
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="endTime">End Time</Label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="endTime"
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={() => setStep('review')}
                disabled={!customerName || !startDate || (!isStay && !startTime)}
              >
                Continue to Review
              </Button>
            </div>
          </div>
        )}

        {step === 'review' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-muted p-4">
              <h3 className="font-semibold mb-2">Booking Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Property:</span>
                  <span className="font-medium">{property.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Guest Name:</span>
                  <span className="font-medium">{customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{isStay ? 'Check-in:' : 'Event Date:'}</span>
                  <span className="font-medium">{startDate} {!isStay && startTime}</span>
                </div>
                {isStay && endDate && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Check-out:</span>
                    <span className="font-medium">{endDate}</span>
                  </div>
                )}
                {!isStay && endTime && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">End Time:</span>
                    <span className="font-medium">{endTime}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Total Amount:</span>
                <div className="flex items-center gap-1 text-2xl font-bold text-primary">
                  <IndianRupee className="h-5 w-5" />
                  <span>{formatPrice(property.price.amount)}</span>
                </div>
              </div>
            </div>

            {createBooking.isError && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                {createBooking.error instanceof Error 
                  ? createBooking.error.message 
                  : 'Failed to create booking. Please try again.'}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setStep('details')} disabled={createBooking.isPending}>
                Back
              </Button>
              <Button onClick={handleSubmit} disabled={createBooking.isPending}>
                {createBooking.isPending ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent"></div>
                    Confirming...
                  </>
                ) : (
                  'Confirm Booking'
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
