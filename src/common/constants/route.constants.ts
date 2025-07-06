export const ROUTE_STATUS = ['active', 'under maintenance', 'blocked'] as const;
export type RouteStatus = (typeof ROUTE_STATUS)[number];

export const TRAFFIC_PATTERNS = [
  'ligero',
  'moderado',
  'pesado',
  'detenido',
] as const;
export type RouteTraffic = (typeof TRAFFIC_PATTERNS)[number];

export const WEATHER_CONDITIONS = [
  'soleado',
  'nublado',
  'lluvioso',
  'tormenta',
  'niebla',
  'viento',
] as const;
export type RouteWeather = (typeof WEATHER_CONDITIONS)[number];
