import { lazy, Suspense } from "react";
import { toast } from "sonner";
import { ErrorState } from "@/components/ErrorState";
import { RouteBadge } from "@/components/RouteBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatBearing,
  formatCoordinate,
  formatDateTime,
  formatOccupancy,
  formatRevenue,
  formatSpeed,
  getRouteLabel,
  getVehicleJourney,
  VEHICLE_STATUS_META,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { useVehicle } from "@/queries/vehicle/vehicle";

const VehicleMap = lazy(() => import("@/components/VehicleMap"));

interface VehicleDetailProps {
  vehicleId: string | null;
  onClose: () => void;
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-xs">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn("text-right font-medium text-foreground", mono && "font-mono")}>
        {value}
      </span>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <p className="text-[0.6875rem] text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-xs font-semibold text-foreground" title={value}>
        {value}
      </p>
    </div>
  );
}

export function VehicleDetail({ vehicleId, onClose }: VehicleDetailProps) {
  const { data: vehicle, isPending, isError, error, isFetching, refetch } = useVehicle(vehicleId);

  const isRefreshing = isFetching && !isPending;
  const statusMeta = vehicle ? VEHICLE_STATUS_META[vehicle.status] : null;
  const journey = vehicle ? getVehicleJourney(vehicle) : null;
  const hasCoordinates = vehicle && vehicle.latitude !== null && vehicle.longitude !== null;

  const handleCopyCoordinates = async () => {
    if (!hasCoordinates) return;
    const coords = `${vehicle.latitude}, ${vehicle.longitude}`;
    try {
      await navigator.clipboard.writeText(coords);
      toast.success(`Koordinat disalin: ${coords}`);
    } catch {
      toast.error("Gagal menyalin koordinat.");
    }
  };

  return (
    <Dialog open={Boolean(vehicleId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-x-hidden overflow-y-auto p-6 sm:max-w-2xl">
        {isRefreshing && (
          <div
            role="progressbar"
            aria-label="Memperbarui detail kendaraan"
            className="absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-primary/15"
          >
            <div className="animate-progress-indeterminate h-full w-1/3 rounded-full bg-primary" />
          </div>
        )}

        <DialogHeader className="gap-2 pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="text-base font-semibold">
              {vehicle ? `Armada ${vehicle.label ?? vehicle.id}` : "Detail Kendaraan"}
            </DialogTitle>

            {vehicle?.route && (
              <RouteBadge route={vehicle.route} className="max-w-none px-2 text-xs" />
            )}

            {vehicle && statusMeta && (
              <Badge variant="secondary" className={cn("gap-1.5", statusMeta.badgeClass)}>
                <span className={cn("size-1.5 rounded-full", statusMeta.dotClass)} />
                <span>{statusMeta.label}</span>
                <span className="font-mono text-[0.625rem] opacity-75">({vehicle.status})</span>
              </Badge>
            )}
          </div>

          <DialogDescription className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              {vehicle
                ? `ID: ${vehicle.id} · Update terakhir: ${formatDateTime(vehicle.updatedAt)}`
                : "Memuat informasi armada..."}
            </span>
            {isRefreshing && (
              <span className="inline-flex items-center gap-1 text-primary">
                <span
                  aria-hidden="true"
                  className="size-2.5 animate-spin rounded-full border border-current border-t-transparent"
                />
                <span>Memperbarui...</span>
              </span>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 pt-2">
          {isPending ? (
            <div className="space-y-4">
              <Skeleton className="h-56 w-full rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
              <div className="grid grid-cols-3 gap-3">
                <Skeleton className="h-14 rounded-lg" />
                <Skeleton className="h-14 rounded-lg" />
                <Skeleton className="h-14 rounded-lg" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Skeleton className="h-28 rounded-lg" />
                <Skeleton className="h-28 rounded-lg" />
              </div>
            </div>
          ) : isError ? (
            <ErrorState
              message={error instanceof Error ? error.message : "Gagal memuat detail kendaraan."}
              onRetry={() => refetch()}
              isRetrying={isFetching}
            />
          ) : (
            <>
              {/* Peta posisi kendaraan + bar koordinat */}
              <div className="space-y-2">
                {hasCoordinates ? (
                  <Suspense fallback={<Skeleton className="h-56 w-full rounded-lg" />}>
                    <VehicleMap
                      latitude={vehicle.latitude!}
                      longitude={vehicle.longitude!}
                      label={vehicle.label ?? vehicle.id}
                      status={`${statusMeta?.label ?? vehicle.status} (${vehicle.status})`}
                    />
                  </Suspense>
                ) : (
                  <div className="flex h-32 items-center justify-center rounded-lg border border-dashed text-xs text-muted-foreground">
                    Koordinat lokasi kendaraan tidak tersedia.
                  </div>
                )}

                {hasCoordinates && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2 text-xs">
                    <span className="font-mono text-muted-foreground">
                      Lat {formatCoordinate(vehicle.latitude)} · Lng{" "}
                      {formatCoordinate(vehicle.longitude)}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="xs" onClick={handleCopyCoordinates}>
                        Salin Koordinat
                      </Button>
                      <Button variant="outline" size="xs" asChild>
                        <a
                          href={`https://www.google.com/maps?q=${vehicle.latitude},${vehicle.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Buka Google Maps ↗
                        </a>
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Alur perjalanan (konsisten dengan Card) */}
              {journey && (
                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-lg border bg-muted/30 px-4 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="text-[0.6875rem] text-muted-foreground">Dari</p>
                    <p className="truncate font-semibold text-foreground" title={journey.origin}>
                      {journey.origin}
                    </p>
                  </div>
                  <span aria-hidden="true" className="text-sm text-muted-foreground">
                    →
                  </span>
                  <div className="min-w-0 text-right">
                    <p className="text-[0.6875rem] text-muted-foreground">Tujuan</p>
                    <p
                      className="truncate font-semibold text-foreground"
                      title={journey.destination}
                    >
                      {journey.destination}
                    </p>
                  </div>
                </div>
              )}

              {/* 3 KPI Ringkas */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatBox label="Kecepatan" value={formatSpeed(vehicle.speed)} />
                <StatBox label="Arah (Bearing)" value={formatBearing(vehicle.bearing)} />
                <StatBox
                  label="Kapasitas / Okupansi"
                  value={formatOccupancy(vehicle.occupancyStatus)}
                />
              </div>

              <Separator />

              {/* Data Rute & Data Trip */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <section>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Data Rute
                  </h3>
                  {vehicle.route ? (
                    <div className="divide-y rounded-lg border px-3">
                      <DetailRow label="Nama Rute" value={getRouteLabel(vehicle.route)} />
                      <DetailRow label="ID Rute" value={vehicle.route.id} mono />
                      <DetailRow label="Kategori" value={vehicle.route.description ?? "-"} />
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Data rute tidak tersedia.</p>
                  )}
                </section>

                <section>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Data Trip
                  </h3>
                  {vehicle.trip ? (
                    <div className="divide-y rounded-lg border px-3">
                      <DetailRow label="ID Trip" value={vehicle.trip.id} mono />
                      <DetailRow label="Block ID" value={vehicle.trip.blockId ?? "-"} mono />
                      <DetailRow label="Status Operasi" value={formatRevenue(vehicle.revenue)} />
                      <DetailRow
                        label="Akses Kursi Roda"
                        value={
                          vehicle.trip.wheelchairAccessible === 1 ? "Tersedia" : "Tidak diketahui"
                        }
                      />
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Data trip tidak tersedia.</p>
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
