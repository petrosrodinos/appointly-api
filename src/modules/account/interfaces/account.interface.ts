export const AccountTypes = {
    CLIENT: 'CLIENT',
    PROVIDER: 'PROVIDER',
    EMPLOYEE: 'EMPLOYEE',
} as const;

export type AccountType = (typeof AccountTypes)[keyof typeof AccountTypes];