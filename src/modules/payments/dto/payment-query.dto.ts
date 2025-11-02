import { PaymentContext, PaymentStatus } from "generated/prisma";
import { z } from "zod";

export const PaymentQuerySchema = z.object({
    booking_uuid: z.string().optional(),
    client_uuid: z.string().optional(),
    status: z.nativeEnum(PaymentStatus).optional(),
    payment_context: z.nativeEnum(PaymentContext).optional(),
    date_from: z.string().optional(),
    date_to: z.string().optional(),
    search: z.string().optional(),
    page: z.string().optional().transform((val) => val ? parseInt(val, 10) : 1),
    limit: z.string().optional().transform((val) => val ? parseInt(val, 10) : 10),
    order_by: z.enum(['created_at', 'amount', 'status', 'payout_amount']).optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
});

export type PaymentQueryType = z.infer<typeof PaymentQuerySchema>;