import { api } from "@/services/http";
import type { ApiListResponse, ApiResource, InfinitePage } from "@/types/jsonapi";
import type { Route, RouteDto } from "@/types/route";

export const toRoute = (r: ApiResource<RouteDto>): Route => ({
  id: r.id,
  shortName: r.attributes.short_name,
  longName: r.attributes.long_name,
  description: r.attributes.description,
  color: r.attributes.color,
  textColor: r.attributes.text_color,
  type: r.attributes.type,
  directionNames: r.attributes.direction_names,
  directionDestinations: r.attributes.direction_destinations,
});

export const getRoutes = async (
  offset: number,
  limit: number,
  signal?: AbortSignal,
): Promise<InfinitePage<Route>> => {
  const res = await api.get<ApiListResponse<RouteDto>>("/routes", {
    params: {
      "page[limit]": limit,
      "page[offset]": offset,
    },
    signal,
  });

  return {
    items: (res.data.data ?? []).map(toRoute),
    nextOffset: res.data.links?.next ? offset + limit : null,
  };
};
