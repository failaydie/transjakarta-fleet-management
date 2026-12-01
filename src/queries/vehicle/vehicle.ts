import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/queries/queryKeys";
import { getVehicleById, getVehicles, getVehicleTotal } from "@/services/vehicle/vehicle";
import type { Vehicle, VehicleFilters, VehicleParams } from "@/types/vehicle";

export const useVehicles = (params: VehicleParams) => {
  return useQuery({
    queryKey: queryKeys.vehicles.list(params),
    queryFn: ({ signal }) => getVehicles(params, signal),
    placeholderData: keepPreviousData,
  });
};

export const useVehicleTotal = (filters: VehicleFilters) => {
  return useQuery({
    queryKey: queryKeys.vehicles.total(filters),
    queryFn: ({ signal }) => getVehicleTotal(filters, signal),
    placeholderData: keepPreviousData,
  });
};

export const useVehicle = (id: string | null) => {
  const queryClient = useQueryClient();

  return useQuery<Vehicle, Error>({
    queryKey: queryKeys.vehicles.detail(id ?? ""),
    queryFn: ({ signal }) => getVehicleById(id!, signal),
    enabled: Boolean(id),
    // Tampilkan data dari cache daftar seketika, lalu perbarui dengan data terbaru dari API
    placeholderData: (): Vehicle | undefined => {
      if (!id) return undefined;
      const lists = queryClient.getQueriesData<Vehicle[]>({
        queryKey: [...queryKeys.vehicles.all, "list"],
      });
      for (const [, items] of lists) {
        const found = items?.find((vehicle) => vehicle.id === id);
        if (found) return found;
      }
      return undefined;
    },
  });
};
