import { AccountType } from 'generated/prisma';
import { z } from 'zod';

export const UserQuerySchema = z.object({
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    search: z.string().optional(),
    account_type: z.nativeEnum(AccountType).optional(),
    country: z.string().optional(),
    city: z.string().optional(),
    address: z.string().optional(),
    active: z.string().transform((val) => val === "true").optional(),
    verified: z.string().transform((val) => val === "true").optional(),
    archived: z.string().transform((val) => val === "true").optional(),
    email_verified: z.string().transform((val) => val === "true").optional(),
    phone_verified: z.string().transform((val) => val === "true").optional(),
    order_by: z.enum(['created_at', 'updated_at', 'email', 'first_name', 'last_name']).optional().default('created_at'),
    order_direction: z.enum(['asc', 'desc']).optional().default('desc'),
});

export const UserRemoveManySchema = z.object({
    uuids: z.array(z.string()),
});

export type UserQueryType = z.infer<typeof UserQuerySchema>;
export type UserRemoveManyType = z.infer<typeof UserRemoveManySchema>;
