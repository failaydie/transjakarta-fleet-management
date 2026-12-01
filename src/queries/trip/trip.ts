import { useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "@/queries/queryKeys";
import { getTrips } from "@/services/trip/trip";

const TRIPS_PAGE_SIZE = 20;

export const useInfiniteTrips = (routeIds: string[]) => {
  return useInfiniteQuery({
    queryKey: queryKeys.trips.infinite(routeIds),
    queryFn: ({ pageParam, signal }) => getTrips(routeIds, pageParam, TRIPS_PAGE_SIZE, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
    enabled: routeIds.length > 0, // hanya fetch jika minimal 1 rute dipilih
    staleTime: 5 * 60 * 1000,
  });
};
