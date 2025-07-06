export const USER_ROLES = ['client', 'admin', 'courier'] as const;
export type UserRole = (typeof USER_ROLES)[number];
