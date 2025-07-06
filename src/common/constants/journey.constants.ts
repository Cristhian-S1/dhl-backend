export const JOURNEY_STATUS = ['in progress', 'completed'] as const;

export type JourneyStatus = (typeof JOURNEY_STATUS)[number];
