import { z } from "zod";

export const ServicesQuerySchema = z.object({
    account_uuid: z.string().optional(),
    name: z.string().optional(),
    description: z.string().optional(),
    price: z.number().optional(),
    slots: z.number().optional(),
    location_types: z.string().optional().transform(val => val?.split(",")),
    payment_types: z.string().optional().transform(val => val?.split(",")),
    visible: z.boolean().optional(),
    order_direction: z.enum(['asc', 'desc']).optional(),
    order_by: z.enum(['created_at', 'updated_at', 'name', 'price',]).optional(),
    limit: z.string().optional().transform(val => parseInt(val)),
    page: z.string().optional().transform(val => parseInt(val)),
    search: z.string().optional(),
});

export type ServicesQueryType = z.infer<typeof ServicesQuerySchema>;
