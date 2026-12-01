import { getOffsetFromLink } from "@/lib/pagination";
import { api } from "@/services/http";
import { toRoute } from "@/services/route/route";
import { toTrip } from "@/services/trip/trip";
import type { ApiItemResponse, ApiListResponse, ApiResource } from "@/types/jsonapi";
import type { RouteDto } from "@/types/route";
import type { TripDto } from "@/types/trip";
import type { Vehicle, VehicleDto, VehicleFilters, VehicleParams } from "@/types/vehicle";

type IncludedIndex = Map<string, ApiResource>;

const indexIncluded = (included: ApiResource[] = []): IncludedIndex =>
  new Map(included.map((item) => [`${item.type}:${item.id}`, item]));

const toVehicle = (v: ApiResource<VehicleDto>, included: IncludedIndex): Vehicle => {
  const routeRef = v.relationships?.route?.data;
  const tripRef = v.relationships?.trip?.data;

  const route = routeRef ? included.get(`route:${routeRef.id}`) : undefined;
  const trip = tripRef ? included.get(`trip:${tripRef.id}`) : undefined;

  return {
    id: v.id,
    label: v.attributes.label,
    status: v.attributes.current_status,
    currentStopSequence: v.attributes.current_stop_sequence,
    latitude: v.attributes.latitude,
    longitude: v.attributes.longitude,
    bearing: v.attributes.bearing,
    speed: v.attributes.speed,
    directionId: v.attributes.direction_id,
    occupancyStatus: v.attributes.occupancy_status,
    revenue: v.attributes.revenue,
    updatedAt: v.attributes.updated_at,
    route: route ? toRoute(route as ApiResource<RouteDto>) : null,
    trip: trip ? toTrip(trip as ApiResource<TripDto>) : null,
  };
};

const buildFilters = ({ routes, trips }: VehicleFilters) => ({
  "filter[route]": routes?.length ? routes.join(",") : undefined,
  "filter[trip]": trips?.length ? trips.join(",") : undefined,
});

export const getVehicles = async (
  params: VehicleParams,
  signal?: AbortSignal,
): Promise<Vehicle[]> => {
  const res = await api.get<ApiListResponse<VehicleDto>>("/vehicles", {
    params: {
      ...buildFilters(params),
      "page[limit]": params.size,
      "page[offset]": (params.page - 1) * params.size,
      include: "route,trip",
    },
    signal,
  });

  const included = indexIncluded(res.data.included);
  return (res.data.data ?? []).map((v) => toVehicle(v, included));
};

export const getVehicleTotal = async (
  filters: VehicleFilters,
  signal?: AbortSignal,
): Promise<number> => {
  const res = await api.get<ApiListResponse<Pick<VehicleDto, "label">>>("/vehicles", {
    params: {
      ...buildFilters(filters),
      "page[limit]": 1,
      "fields[vehicle]": "label",
    },
    signal,
  });

  const lastOffset = getOffsetFromLink(res.data.links?.last);
  return lastOffset !== null ? lastOffset + 1 : (res.data.data?.length ?? 0);
};

export const getVehicleById = async (id: string, signal?: AbortSignal): Promise<Vehicle> => {
  const res = await api.get<ApiItemResponse<VehicleDto>>(`/vehicles/${id}`, {
    params: { include: "route,trip" },
    signal,
  });
  return toVehicle(res.data.data, indexIncluded(res.data.included));
};
