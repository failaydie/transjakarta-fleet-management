import type { VehicleFilters, VehicleParams } from "@/types/vehicle";

export const queryKeys = {
  vehicles: {
    all: ["vehicles"] as const,
    list: (params: VehicleParams) => ["vehicles", "list", params] as const,
    total: (filters: VehicleFilters) => ["vehicles", "total", filters] as const,
    detail: (id: string) => ["vehicles", "detail", id] as const,
  },
  routes: {
    infinite: () => ["routes", "infinite"] as const,
  },
  trips: {
    infinite: (routeIds: string[]) => ["trips", "infinite", [...routeIds].sort()] as const,
  },
};
