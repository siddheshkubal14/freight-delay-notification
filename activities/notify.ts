import fetch from "cross-fetch";
import { z } from "zod";
import type { NotificationResult } from "../types";
import config from "../config";
import { log } from "../utils/logger";
import { SendEmailParamsSchema } from "../validation/sendEmailParamsSchema";
import { API } from "../constants";

export type SendNotificationParams = z.infer<typeof SendEmailParamsSchema>;


/**
 * 
 * @param params - email details: toEmail, subject, plainText, html (optional)
 * @returns Promise<NotificationResult> - result of the notification attempt
 */
export async function sendEmailNotification(
    params: unknown
): Promise<NotificationResult> {
    // Validate params using Zod
    const parseResult = SendEmailParamsSchema.safeParse(params);
    if (!parseResult.success) {
        log(
            "warn",
            "[notify] Validation failed for sendEmailNotification",
            "notify",
            { input: params, errors: parseResult.error }
        );
        throw new Error("Validation failed for sendEmailNotification");
    }

    const { toEmail, subject, plainText, html } = parseResult.data;

    const sgKey = config.sendGridApiKey;
    const from = config.fromEmail;

    // Mock send if no SendGrid API key
    if (!sgKey) {
        log(
            "warn",
            "[notify] SENDGRID_API_KEY not configured — using mock notification.",
            "notify",
            { toEmail }
        );
        return { success: true, provider: "mock", info: `Mock send to ${toEmail}` };
    }

    log(
        "info",
        `[notify] Sending message to ${toEmail}`,
        "notify",
        { subject, plainText, html }
    );

    try {
        const body = {
            personalizations: [
                { to: [{ email: toEmail }], subject: subject ?? "Delivery delay notification" }
            ],
            from: { email: from },
            content: [
                { type: "text/plain", value: plainText },
                { type: "text/html", value: html ?? `<p>${plainText}</p>` }
            ]
        };

        const res = await fetch(API.sendgrid, {
            method: "POST",
            headers: { Authorization: `Bearer ${sgKey}`, "Content-Type": "application/json" },
            body: JSON.stringify(body)
        });

        if (res.status === 202) {
            log("info", "[notify] SendGrid accepted the message.", "notify");
            return { success: true, provider: "sendgrid", info: "accepted" };
        } else {
            const text = await res.text();
            log(
                "error",
                "[notify] SendGrid returned non-202",
                "notify",
                { status: res.status, text }
            );
            return { success: false, provider: "sendgrid", info: `status ${res.status}` };
        }
    } catch (err: any) {
        log(
            "error",
            "[notify] Error sending via SendGrid",
            "notify",
            { error: err.message || err }
        );
        return { success: false, provider: "sendgrid", info: `${err}` };
    }
}
