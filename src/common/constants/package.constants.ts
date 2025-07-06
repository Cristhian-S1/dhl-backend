export const PACKAGE_STATUS = ['pending', 'in transit', 'delivered'] as const;
export type PackageStatus = (typeof PACKAGE_STATUS)[number];

export const PACKAGE_HISTORY_STATUS = ['in transit', 'delivered'] as const;
export type PackageHistoryStatus = (typeof PACKAGE_HISTORY_STATUS)[number];
