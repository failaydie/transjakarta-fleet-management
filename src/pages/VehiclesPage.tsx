import { useCallback, useEffect, useState } from "react";
import { RefreshIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";
import { PaginationBar } from "@/components/PaginationBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VehicleDetail } from "@/components/VehicleDetail";
import { VehicleFilters } from "@/components/VehicleFilters";
import { VehicleList } from "@/components/VehicleList";
import { PAGE_SIZE_OPTIONS, useVehicleFilters } from "@/hooks/useVehicleFilters";
import { cn } from "@/lib/utils";
import { useVehicles, useVehicleTotal } from "@/queries/vehicle/vehicle";
import type { Vehicle } from "@/types/vehicle";

export function VehiclesPage() {
  const {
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
  } = useVehicleFilters();

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const vehiclesQuery = useVehicles({ page, size, routes, trips });

  // Total hanya bergantung pada filter, jadi tidak ikut di-fetch ulang saat pindah halaman
  const totalQuery = useVehicleTotal({ routes, trips });
  const total = totalQuery.data;
  const totalPages = total === undefined ? undefined : Math.max(1, Math.ceil(total / size));

  // Halaman di luar jangkauan (mis. ?page=999 atau data menyusut) -> arahkan ke halaman terakhir
  useEffect(() => {
    if (totalPages !== undefined && page > totalPages) {
      setPage(totalPages, { replace: true });
    }
  }, [page, totalPages, setPage]);

  const isBackgroundLoading = vehiclesQuery.isFetching && !vehiclesQuery.isPending;

  const handleSelectVehicle = useCallback((vehicle: Vehicle) => {
    setSelectedVehicleId(vehicle.id);
  }, []);

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRefresh = async () => {
    setIsManualRefreshing(true);
    try {
      const results = await Promise.all([vehiclesQuery.refetch(), totalQuery.refetch()]);
      if (results.some((result) => result.isError)) {
        toast.error("Gagal memperbarui data armada.");
      } else {
        toast.success("Data armada berhasil diperbarui.");
      }
    } finally {
      setIsManualRefreshing(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      <title>Sistem Manajemen Armada - Transjakarta</title>

      {/* Top progress bar untuk pindah halaman, ubah filter, dan refresh */}
      {isBackgroundLoading && (
        <div
          role="progressbar"
          aria-label="Memuat data armada"
          className="fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/15"
        >
          <div className="animate-progress-indeterminate h-full w-1/3 rounded-full bg-primary" />
        </div>
      )}

      <header className="flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Sistem Manajemen Armada</h1>
            {total !== undefined && (
              <Badge variant="secondary" className="text-xs font-medium">
                {total} {hasActiveFilters ? "armada ditemukan" : "armada aktif"}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Pemantauan posisi dan status kendaraan secara real-time
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={vehiclesQuery.isFetching}
          className="w-fit gap-1.5"
        >
          <HugeiconsIcon
            icon={RefreshIcon}
            strokeWidth={2}
            className={cn("size-3.5", isManualRefreshing && "animate-spin")}
          />
          <span>{isManualRefreshing ? "Memperbarui..." : "Refresh Data"}</span>
        </Button>
      </header>

      <VehicleFilters
        routes={routes}
        trips={trips}
        onRoutesChange={setRoutes}
        onTripsChange={setTrips}
        onReset={resetFilters}
      />

      <main className="flex flex-1 flex-col gap-6">
        <VehicleList
          vehicles={vehiclesQuery.data}
          isPending={vehiclesQuery.isPending}
          isError={vehiclesQuery.isError}
          errorMessage={vehiclesQuery.error?.message}
          isRetrying={vehiclesQuery.isFetching}
          isDimmed={isBackgroundLoading}
          skeletonCount={size}
          page={page}
          hasActiveFilters={hasActiveFilters}
          onRetry={() => vehiclesQuery.refetch()}
          onSelect={handleSelectVehicle}
          onGoToFirstPage={() => setPage(1)}
          onResetFilters={resetFilters}
        />

        {total !== undefined && totalPages !== undefined && total > 0 && !vehiclesQuery.isError && (
          <PaginationBar
            page={page}
            size={size}
            total={total}
            totalPages={totalPages}
            pageSizeOptions={PAGE_SIZE_OPTIONS}
            onPageChange={handlePageChange}
            onSizeChange={setSize}
            disabled={vehiclesQuery.isPlaceholderData}
          />
        )}
      </main>

      <VehicleDetail vehicleId={selectedVehicleId} onClose={() => setSelectedVehicleId(null)} />
    </div>
  );
}
