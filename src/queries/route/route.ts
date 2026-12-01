import { useInfiniteQuery } from "@tanstack/react-query";
import { queryKeys } from "@/queries/queryKeys";
import { getRoutes } from "@/services/route/route";

const ROUTES_PAGE_SIZE = 20;

export const useInfiniteRoutes = () => {
  return useInfiniteQuery({
    queryKey: queryKeys.routes.infinite(),
    queryFn: ({ pageParam, signal }) => getRoutes(pageParam, ROUTES_PAGE_SIZE, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset ?? undefined,
    staleTime: 5 * 60 * 1000, // data rute jarang berubah (5 menit)
  });
};
