import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export const PAGE_SIZE_OPTIONS = [6, 12, 24, 48] as const;

const DEFAULT_PAGE = 1;
const DEFAULT_SIZE = 12;

const parsePositiveInt = (value: string | null, fallback: number): number => {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const parseList = (value: string | null): string[] => {
  if (!value) return [];
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const setList = (params: URLSearchParams, key: string, values: string[]) => {
  if (values.length > 0) {
    params.set(key, values.join(","));
  } else {
    params.delete(key);
  }
};

interface NavigateOptions {
  replace?: boolean;
}

export const useVehicleFilters = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE);
  const rawSize = parsePositiveInt(searchParams.get("size"), DEFAULT_SIZE);
  const size = PAGE_SIZE_OPTIONS.includes(rawSize as (typeof PAGE_SIZE_OPTIONS)[number])
    ? rawSize
    : DEFAULT_SIZE;

  const routeParam = searchParams.get("route");
  const tripParam = searchParams.get("trip");

  const routes = useMemo(() => parseList(routeParam), [routeParam]);
  const trips = useMemo(() => parseList(tripParam), [tripParam]);

  const update = useCallback(
    (mutate: (params: URLSearchParams) => void, options?: NavigateOptions) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        mutate(next);
        return next;
      }, options);
    },
    [setSearchParams],
  );

  const setPage = useCallback(
    (nextPage: number, options?: NavigateOptions) =>
      update((params) => params.set("page", String(Math.max(1, nextPage))), options),
    [update],
  );

  const setSize = useCallback(
    (nextSize: number) =>
      update((params) => {
        params.set("size", String(nextSize));
        params.set("page", "1");
      }),
    [update],
  );

  const setRoutes = useCallback(
    (nextRoutes: string[]) =>
      update((params) => {
        setList(params, "route", nextRoutes);
        params.delete("trip");
        params.set("page", "1");
      }),
    [update],
  );

  const setTrips = useCallback(
    (nextTrips: string[]) =>
      update((params) => {
        setList(params, "trip", nextTrips);
        params.set("page", "1");
      }),
    [update],
  );

  const resetFilters = useCallback(
    () =>
      update((params) => {
        params.delete("route");
        params.delete("trip");
        params.set("page", "1");
      }),
    [update],
  );

  const hasActiveFilters = routes.length > 0 || trips.length > 0;

  return {
    page,
    size,
    routes,
    trips,
    hasActiveFilters,
    setPage,
    setSize,
    setRoutes,
    setTrips,
    resetFilters,
  };
};
