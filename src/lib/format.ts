import type { Route } from "@/types/route";
import type { Vehicle, VehicleStatus } from "@/types/vehicle";

export const getRouteLabel = (route: Pick<Route, "id" | "shortName" | "longName">): string =>
  route.shortName
    ? `${route.shortName} - ${route.longName ?? route.id}`
    : (route.longName ?? route.id);

const dateTimeFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export const formatDateTime = (isoString: string): string => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  return dateTimeFormatter.format(date);
};

export const formatCoordinate = (value: number | null): string => {
  if (value === null) return "-";
  return value.toFixed(5);
};

export const formatSpeed = (metersPerSecond: number | null): string => {
  if (metersPerSecond === null) return "-";
  const kmh = metersPerSecond * 3.6;
  return `${kmh.toFixed(1)} km/jam`;
};

const COMPASS_DIRECTIONS = [
  "Utara",
  "Timur Laut",
  "Timur",
  "Tenggara",
  "Selatan",
  "Barat Daya",
  "Barat",
  "Barat Laut",
] as const;

export const formatBearing = (degrees: number | null): string => {
  if (degrees === null) return "-";
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return `${Math.round(normalized)}° (${COMPASS_DIRECTIONS[index]})`;
};

const OCCUPANCY_LABELS: Record<string, string> = {
  EMPTY: "Kosong",
  MANY_SEATS_AVAILABLE: "Banyak Kursi Kosong",
  FEW_SEATS_AVAILABLE: "Kursi Terbatas",
  STANDING_ROOM_ONLY: "Hanya Berdiri",
  CRUSHED_STANDING_ROOM_ONLY: "Sangat Padat",
  FULL: "Penuh",
  NOT_ACCEPTING_PASSENGERS: "Tidak Menerima Penumpang",
  NO_DATA_AVAILABLE: "Data Tidak Tersedia",
};

export const formatOccupancy = (status: string | null): string => {
  if (!status) return "-";
  return OCCUPANCY_LABELS[status] ?? status.replaceAll("_", " ");
};

const REVENUE_LABELS: Record<string, string> = {
  REVENUE: "Beroperasi (Reguler)",
  NON_REVENUE: "Tidak Beroperasi / Dinas",
};

export const formatRevenue = (revenue: string | null): string => {
  if (!revenue) return "-";
  return REVENUE_LABELS[revenue] ?? revenue.replaceAll("_", " ");
};

export const VEHICLE_STATUS_META: Record<
  VehicleStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  IN_TRANSIT_TO: {
    label: "Dalam Perjalanan",
    badgeClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    dotClass: "bg-emerald-500",
  },
  INCOMING_AT: {
    label: "Tiba di Halte",
    badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    dotClass: "bg-amber-500",
  },
  STOPPED_AT: {
    label: "Berhenti",
    badgeClass: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
    dotClass: "bg-slate-500",
  },
};

export const getVehicleJourney = (
  vehicle: Pick<Vehicle, "directionId" | "route" | "trip">,
): { origin: string; destination: string } => {
  const destinations = vehicle.route?.directionDestinations ?? [];
  const dir = vehicle.directionId;

  if ((dir === 0 || dir === 1) && destinations.length >= 2) {
    const origin = destinations[1 - dir] || "-";
    const destination = vehicle.trip?.headsign || destinations[dir] || "-";
    return { origin, destination };
  }

  return {
    origin: vehicle.route?.longName || vehicle.route?.shortName || "-",
    destination: vehicle.trip?.headsign || "-",
  };
};
