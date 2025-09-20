import { z } from "zod";

export const SendEmailParamsSchema = z.object({
    toEmail: z.string().email(),
    subject: z.string().optional(),
    plainText: z.string().optional(),
    html: z.string().optional()
}).refine(data => data.plainText || data.html, {
    message: "Either plainText or html is required"
});