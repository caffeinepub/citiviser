import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from '../../../hooks/useActor';
import { BookingView, Price, Time } from '../../../backend';

export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      propertyId,
      customerName,
      amount,
      bookingType,
      startTime,
      endTime,
    }: {
      propertyId: string;
      customerName: string;
      amount: Price;
      bookingType: string;
      startTime: Time;
      endTime: Time;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createBooking(propertyId, customerName, amount, bookingType, startTime, endTime);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myBookings'] });
    },
  });
}

export function useGetBookingById(id: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<BookingView>({
    queryKey: ['booking', id],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getBookingById(id);
    },
    enabled: !!actor && !actorFetching && !!id,
  });
}

export function useListMyBookings() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<BookingView[]>({
    queryKey: ['myBookings'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.listMyBookings();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useListBookingsByPartner() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<BookingView[]>({
    queryKey: ['partnerBookings'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.listBookingsByPartner();
    },
    enabled: !!actor && !actorFetching,
  });
}
