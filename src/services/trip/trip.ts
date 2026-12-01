import { api } from "@/services/http";
import type { ApiListResponse, ApiResource, InfinitePage } from "@/types/jsonapi";
import type { Trip, TripDto } from "@/types/trip";

export const toTrip = (t: ApiResource<TripDto>): Trip => ({
  id: t.id,
  name: t.attributes.name,
  headsign: t.attributes.headsign,
  directionId: t.attributes.direction_id,
  blockId: t.attributes.block_id,
  revenue: t.attributes.revenue,
  wheelchairAccessible: t.attributes.wheelchair_accessible,
  bikesAllowed: t.attributes.bikes_allowed,
});

export const getTrips = async (
  routeIds: string[],
  offset: number,
  limit: number,
  signal?: AbortSignal,
): Promise<InfinitePage<Trip>> => {
  const res = await api.get<ApiListResponse<TripDto>>("/trips", {
    params: {
      "filter[route]": routeIds.join(","),
      "page[limit]": limit,
      "page[offset]": offset,
    },
    signal,
  });

  return {
    items: (res.data.data ?? []).map(toTrip),
    nextOffset: res.data.links?.next ? offset + limit : null,
  };
};
