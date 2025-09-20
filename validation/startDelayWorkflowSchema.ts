import { z } from 'zod';

export const startDelayWorkflowSchema = z.object({
    deliveryId: z.string().optional(),
    route: z.object({
        origin: z.string().min(1, "Origin is required"),
        destination: z.string().min(1, "Destination is required"),
        departureTime: z.number().optional()
    }),
    delayThresholdMinutes: z.number().int().positive().optional(),
    recipientEmail: z.email().optional()
});