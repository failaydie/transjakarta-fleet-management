import type { Route } from "./route";
import type { Trip } from "./trip";

export type VehicleStatus = "INCOMING_AT" | "STOPPED_AT" | "IN_TRANSIT_TO";

export interface VehicleDto {
  label: string | null;
  current_status: VehicleStatus;
  current_stop_sequence: number | null;
  latitude: number | null;
  longitude: number | null;
  bearing: number | null;
  speed: number | null;
  direction_id: number | null;
  occupancy_status: string | null;
  revenue: string;
  updated_at: string;
}

export interface Vehicle {
  id: string;
  label: string | null;
  status: VehicleStatus;
  currentStopSequence: number | null;
  latitude: number | null;
  longitude: number | null;
  bearing: number | null;
  speed: number | null;
  directionId: number | null;
  occupancyStatus: string | null;
  revenue: string;
  updatedAt: string;
  route: Route | null;
  trip: Trip | null;
}

export interface VehicleFilters {
  routes?: string[];
  trips?: string[];
}

export interface VehicleParams extends VehicleFilters {
  page: number;
  size: number;
}
