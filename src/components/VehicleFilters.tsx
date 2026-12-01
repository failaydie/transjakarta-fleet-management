import { useMemo } from "react";
import { MultiSelect, type MultiSelectOption } from "@/components/MultiSelect";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getRouteLabel } from "@/lib/format";
import { useInfiniteRoutes } from "@/queries/route/route";
import { useInfiniteTrips } from "@/queries/trip/trip";

interface VehicleFiltersProps {
  routes: string[];
  trips: string[];
  onRoutesChange: (routes: string[]) => void;
  onTripsChange: (trips: string[]) => void;
  onReset: () => void;
}

interface FilterChipProps {
  label: string;
  removeLabel: string;
  onRemove: () => void;
}

function FilterChip({ label, removeLabel, onRemove }: FilterChipProps) {
  return (
    <Badge variant="outline" className="gap-1.5 pr-1">
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        className="rounded-full px-1 text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        ×
      </button>
    </Badge>
  );
}

export function VehicleFilters({
  routes,
  trips,
  onRoutesChange,
  onTripsChange,
  onReset,
}: VehicleFiltersProps) {
  const routesQuery = useInfiniteRoutes();
  const tripsQuery = useInfiniteTrips(routes);

  const routeOptions = useMemo<MultiSelectOption[]>(() => {
    if (!routesQuery.data) return [];
    return routesQuery.data.pages
      .flatMap((page) => page.items)
      .map((route) => ({
        value: route.id,
        label: getRouteLabel(route),
        description: route.description ?? undefined,
      }));
  }, [routesQuery.data]);

  const tripOptions = useMemo<MultiSelectOption[]>(() => {
    if (!tripsQuery.data) return [];
    return tripsQuery.data.pages
      .flatMap((page) => page.items)
      .map((trip) => ({
        value: trip.id,
        label: trip.headsign ? `${trip.headsign} (${trip.id})` : `Trip ${trip.id}`,
        description: trip.blockId ? `Block: ${trip.blockId}` : undefined,
      }));
  }, [tripsQuery.data]);

  const hasActiveFilters = routes.length > 0 || trips.length > 0;

  return (
    <section
      aria-label="Filter kendaraan"
      className="space-y-3 rounded-xl border bg-card p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center gap-3">
        <MultiSelect
          placeholder="Filter Rute"
          searchPlaceholder="Cari rute..."
          emptyMessage="Rute tidak ditemukan."
          options={routeOptions}
          selected={routes}
          onChange={onRoutesChange}
          isLoading={routesQuery.isPending}
          isError={routesQuery.isError}
          errorMessage="Gagal memuat daftar rute."
          onRetry={() => routesQuery.refetch()}
          hasNextPage={routesQuery.hasNextPage}
          isFetchingNextPage={routesQuery.isFetchingNextPage}
          onLoadMore={() => routesQuery.fetchNextPage()}
        />

        <MultiSelect
          placeholder={routes.length === 0 ? "Pilih rute terlebih dahulu" : "Filter Trip"}
          searchPlaceholder="Cari trip..."
          emptyMessage="Trip tidak ditemukan."
          options={tripOptions}
          selected={trips}
          onChange={onTripsChange}
          disabled={routes.length === 0}
          isLoading={tripsQuery.isPending && routes.length > 0}
          isError={tripsQuery.isError}
          errorMessage="Gagal memuat daftar trip."
          onRetry={() => tripsQuery.refetch()}
          hasNextPage={tripsQuery.hasNextPage}
          isFetchingNextPage={tripsQuery.isFetchingNextPage}
          onLoadMore={() => tripsQuery.fetchNextPage()}
        />

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            Reset Filter
          </Button>
        )}
      </div>

      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5">
          {routes.map((routeId) => (
            <FilterChip
              key={`route-${routeId}`}
              label={`Rute: ${routeOptions.find((o) => o.value === routeId)?.label ?? routeId}`}
              removeLabel={`Hapus filter rute ${routeId}`}
              onRemove={() => onRoutesChange(routes.filter((id) => id !== routeId))}
            />
          ))}
          {trips.map((tripId) => (
            <FilterChip
              key={`trip-${tripId}`}
              label={`Trip: ${tripOptions.find((o) => o.value === tripId)?.label ?? tripId}`}
              removeLabel={`Hapus filter trip ${tripId}`}
              onRemove={() => onTripsChange(trips.filter((id) => id !== tripId))}
            />
          ))}
        </div>
      )}
    </section>
  );
}
