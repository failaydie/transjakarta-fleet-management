import { memo } from "react";
import { RouteBadge } from "@/components/RouteBadge";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCoordinate,
  formatDateTime,
  getVehicleJourney,
  VEHICLE_STATUS_META,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Vehicle } from "@/types/vehicle";

interface VehicleCardProps {
  vehicle: Vehicle;
  onSelect: (vehicle: Vehicle) => void;
}

// memo: card tidak render ulang saat parent re-render (mis. toggle loading) selama props sama
export const VehicleCard = memo(function VehicleCard({ vehicle, onSelect }: VehicleCardProps) {
  const statusMeta = VEHICLE_STATUS_META[vehicle.status];
  const { origin, destination } = getVehicleJourney(vehicle);

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => onSelect(vehicle)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(vehicle);
        }
      }}
      className="cursor-pointer transition-all hover:ring-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CardHeader className="gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle className="text-base font-semibold">
            Armada {vehicle.label ?? vehicle.id}
          </CardTitle>
          {vehicle.route && <RouteBadge route={vehicle.route} />}
        </div>

        <CardDescription
          className="truncate"
          title={vehicle.route?.longName || vehicle.route?.shortName || undefined}
        >
          {vehicle.route?.longName ||
            vehicle.route?.shortName ||
            vehicle.route?.description ||
            `ID: ${vehicle.id}`}
        </CardDescription>

        <CardAction className="flex flex-col items-end gap-0.5">
          <Badge variant="secondary" className={cn("gap-1.5", statusMeta?.badgeClass)}>
            <span className={cn("size-1.5 rounded-full", statusMeta?.dotClass)} />
            <span>{statusMeta?.label ?? vehicle.status}</span>
          </Badge>
          <span className="font-mono text-[0.625rem] text-muted-foreground">{vehicle.status}</span>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-2.5 text-xs">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-md bg-muted/50 p-2.5">
          <div className="min-w-0">
            <p className="text-[0.6875rem] text-muted-foreground">Dari</p>
            <p className="truncate font-medium text-foreground" title={origin}>
              {origin}
            </p>
          </div>
          <span aria-hidden="true" className="text-muted-foreground">
            →
          </span>
          <div className="min-w-0 text-right">
            <p className="text-[0.6875rem] text-muted-foreground">Tujuan</p>
            <p className="truncate font-medium text-foreground" title={destination}>
              {destination}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-[0.6875rem] text-muted-foreground">
          <span>Lat / Lng</span>
          <span className="font-mono text-foreground/80">
            {formatCoordinate(vehicle.latitude)}, {formatCoordinate(vehicle.longitude)}
          </span>
        </div>
      </CardContent>

      <CardFooter className="justify-between border-t pt-3 text-[0.6875rem] text-muted-foreground">
        <span>Update: {formatDateTime(vehicle.updatedAt)}</span>
        <span className="font-medium text-primary opacity-80 transition-opacity group-hover/card:opacity-100">
          Lihat detail →
        </span>
      </CardFooter>
    </Card>
  );
});

export function VehicleCardSkeleton() {
  return (
    <Card aria-hidden="true">
      <CardHeader className="gap-1.5">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-5 w-12 rounded" />
        </div>
        <Skeleton className="h-4 w-32" />
        <CardAction className="flex flex-col items-end gap-1">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-3 w-16" />
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-2.5">
        <div className="grid grid-cols-2 gap-3 rounded-md bg-muted/50 p-2.5">
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="space-y-1.5">
            <Skeleton className="h-3 w-12" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <Skeleton className="h-3 w-14" />
          <Skeleton className="h-3 w-36" />
        </div>
      </CardContent>

      <CardFooter className="justify-between border-t pt-3">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-3 w-20" />
      </CardFooter>
    </Card>
  );
}
