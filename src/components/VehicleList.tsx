import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/ui/button";
import { VehicleCard, VehicleCardSkeleton } from "@/components/VehicleCard";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@/types/vehicle";

interface VehicleListProps {
  vehicles: Vehicle[] | undefined;
  isPending: boolean;
  isError: boolean;
  errorMessage?: string;
  isRetrying: boolean;
  isDimmed: boolean;
  skeletonCount: number;
  page: number;
  hasActiveFilters: boolean;
  onRetry: () => void;
  onSelect: (vehicle: Vehicle) => void;
  onGoToFirstPage: () => void;
  onResetFilters: () => void;
}

const GRID_CLASS = "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3";

/**
 * Menangani 4 state tampilan daftar: loading (skeleton), error, kosong, dan data.
 */
export function VehicleList({
  vehicles,
  isPending,
  isError,
  errorMessage,
  isRetrying,
  isDimmed,
  skeletonCount,
  page,
  hasActiveFilters,
  onRetry,
  onSelect,
  onGoToFirstPage,
  onResetFilters,
}: VehicleListProps) {
  if (isPending) {
    return (
      <div className={GRID_CLASS}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <VehicleCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  if (isError || !vehicles) {
    return (
      <ErrorState
        message={errorMessage ?? "Terjadi kesalahan saat memuat data."}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 text-center">
        <p className="text-sm font-medium">Tidak ada kendaraan ditemukan</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {hasActiveFilters
            ? "Tidak ada armada yang cocok dengan kombinasi filter Rute dan Trip."
            : "Coba muat ulang data beberapa saat lagi."}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {page > 1 && (
            <Button variant="outline" size="sm" onClick={onGoToFirstPage}>
              Kembali ke halaman 1
            </Button>
          )}
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={onResetFilters}>
              Reset Filter
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        GRID_CLASS,
        "transition-opacity duration-200",
        isDimmed && "pointer-events-none opacity-50",
      )}
    >
      {vehicles.map((vehicle) => (
        <VehicleCard key={vehicle.id} vehicle={vehicle} onSelect={onSelect} />
      ))}
    </div>
  );
}
