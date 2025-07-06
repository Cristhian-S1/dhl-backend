export const NOTIFICATION_TYPES = ['info', 'alert'] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];
