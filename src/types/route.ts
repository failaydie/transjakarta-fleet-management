export interface RouteDto {
  short_name: string | null;
  long_name: string | null;
  description: string | null;
  color: string | null;
  text_color: string | null;
  type: number;
  direction_names: string[];
  direction_destinations: string[];
  fare_class: string | null;
}

export interface Route {
  id: string;
  shortName: string | null;
  longName: string | null;
  description: string | null;
  color: string | null;
  textColor: string | null;
  type: number;
  directionNames: string[];
  directionDestinations: string[];
}
