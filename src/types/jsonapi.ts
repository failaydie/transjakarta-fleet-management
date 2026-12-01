export interface ApiResource<A = unknown> {
  id: string;
  type: string;
  attributes: A;
  relationships?: Record<string, { data: { id: string; type: string } | null }>;
}

export interface ApiLinks {
  first?: string;
  last?: string;
  next?: string;
  prev?: string;
}

export interface ApiListResponse<A> {
  data: ApiResource<A>[];
  included?: ApiResource[];
  links?: ApiLinks;
}

export interface ApiItemResponse<A> {
  data: ApiResource<A>;
  included?: ApiResource[];
}

export interface InfinitePage<T> {
  items: T[];
  nextOffset: number | null;
}
