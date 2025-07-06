export const ASSIGNMENT_STATUS = [
  'pending',
  'in progress',
  'completed',
] as const;
export type AssignmentStatus = (typeof ASSIGNMENT_STATUS)[number];
