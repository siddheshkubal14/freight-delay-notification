import { z } from "zod";

/**
 * Zod schema for validating route input to getTrafficForRoute
 */
export const getTrafficRouteSchema = z.object({
    origin: z
        .string()
        .min(1, "Origin is required")
        .max(200, "Origin is too long"),
    destination: z
        .string()
        .min(1, "Destination is required")
        .max(200, "Destination is too long"),
    departureTime: z
        .string()
        .optional() // optional; defaults to 'now' in activity
        .refine((val) => {
            // Simple ISO datetime check if provided
            return val ? !isNaN(Date.parse(val)) : true;
        }, "Invalid departureTime format")
});
