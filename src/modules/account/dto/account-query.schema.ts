import { AccountType } from 'generated/prisma';
import { z } from 'zod';

export const AccountQuerySchema = z.object({
    account_type: z.nativeEnum(AccountType).optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    phone_or_email: z.string().optional(),
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    country: z.string().optional(),
    city: z.string().optional(),
    address: z.string().optional(),
    active: z.string().transform((val) => val === "true").optional(),
    verified: z.string().transform((val) => val === "true").optional(),
    archived: z.string().transform((val) => val === "true").optional(),
    zip_code: z.string().optional(),
});


export type AccountQueryType = z.infer<typeof AccountQuerySchema>;