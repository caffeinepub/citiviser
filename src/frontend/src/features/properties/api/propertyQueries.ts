import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useActor } from '../../../hooks/useActor';
import { PropertyView, Price, Location } from '../../../backend';

// Standard retry configuration for queries
const QUERY_RETRY_CONFIG = {
  retry: 2,
  retryDelay: (attemptIndex: number) => Math.min(1000 * 2 ** attemptIndex, 5000),
};

export function useListMyProperties() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PropertyView[]>({
    queryKey: ['myProperties'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.listMyProperties();
    },
    enabled: !!actor && !actorFetching,
    ...QUERY_RETRY_CONFIG,
  });
}

export function useListPropertiesPublic(location: string, type: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PropertyView[]>({
    queryKey: ['publicProperties', location, type],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.listPropertiesPublic(location, type);
    },
    enabled: !!actor && !actorFetching,
    ...QUERY_RETRY_CONFIG,
  });
}

export function useGetFilteredProperties(
  search: string,
  priceMin: bigint,
  priceMax: bigint,
  type: string,
  verifiedOnly: boolean
) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PropertyView[]>({
    queryKey: ['filteredProperties', search, priceMin.toString(), priceMax.toString(), type, verifiedOnly],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getFilteredProperties(search, priceMin, priceMax, type, verifiedOnly);
    },
    enabled: !!actor && !actorFetching,
    ...QUERY_RETRY_CONFIG,
  });
}

export function useGetPropertyById(id: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PropertyView>({
    queryKey: ['property', id],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getPropertyById(id);
    },
    enabled: !!actor && !actorFetching && !!id,
    ...QUERY_RETRY_CONFIG,
  });
}

export function useCreateProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      type,
      description,
      price,
      location,
      images,
    }: {
      name: string;
      type: string;
      description: string;
      price: Price;
      location: Location;
      images: string[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProperty(name, type, description, price, location, images);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProperties'] });
      queryClient.invalidateQueries({ queryKey: ['publicProperties'] });
      queryClient.invalidateQueries({ queryKey: ['filteredProperties'] });
    },
  });
}

export function useUpdateProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      name,
      price,
      description,
      location,
      images,
    }: {
      id: string;
      name: string;
      price: Price;
      description: string;
      location: Location;
      images: string[];
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProperty(id, name, price, description, location, images);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['myProperties'] });
      queryClient.invalidateQueries({ queryKey: ['property', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['publicProperties'] });
      queryClient.invalidateQueries({ queryKey: ['filteredProperties'] });
    },
  });
}

export function useDeleteProperty() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteProperty(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myProperties'] });
      queryClient.invalidateQueries({ queryKey: ['publicProperties'] });
      queryClient.invalidateQueries({ queryKey: ['filteredProperties'] });
    },
    retry: 1,
  });
}
