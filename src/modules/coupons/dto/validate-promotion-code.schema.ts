import { z } from 'zod';

export const ValidatePromotionCodeSchema = z.object({
    service_uuid: z.string().min(1, 'Service UUID is required'),
    code: z.string().min(1, 'Promotion code is required'),
});

export type ValidatePromotionCodeType = z.infer<typeof ValidatePromotionCodeSchema>;

