export interface TripDto {
  name: string;
  headsign: string | null;
  direction_id: number | null;
  block_id: string | null;
  revenue: string;
  wheelchair_accessible: number;
  bikes_allowed: number;
}

export interface Trip {
  id: string;
  name: string;
  headsign: string | null;
  directionId: number | null;
  blockId: string | null;
  revenue: string;
  wheelchairAccessible: number;
  bikesAllowed: number;
}
