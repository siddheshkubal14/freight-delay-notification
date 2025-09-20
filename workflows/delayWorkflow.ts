import { proxyActivities } from "@temporalio/workflow";
import type * as activities from "../activities/index";
import type { RouteSpec } from "../types";

/**
 * Proxy only the activities. Workflows must remain deterministic and cannot use Node globals.
 */
const { getTrafficForRoute, generateDelayMessage, sendEmailNotification } = proxyActivities<
    typeof activities
>({
    startToCloseTimeout: "1 minute",
});

export type DelayWorkflowInput = {
    deliveryId?: string;
    route: RouteSpec;
    delayThresholdMinutes?: number;
    recipientEmail?: string;
};

export async function delayWorkflow(input: DelayWorkflowInput): Promise<string> {
    const threshold = input.delayThresholdMinutes ?? 30;
    const recipient = input.recipientEmail ?? "customer@example.com";

    // 1) Fetching traffic
    let traffic;
    try {
        traffic = await getTrafficForRoute(input.route);
    } catch (err) {
        return `Workflow ended prematurely: Failed to fetch traffic for route: ${(err as Error).message ?? String(err)}`;
    }

    // 2) Computing delay minutes
    const delayMinutes = Math.round((traffic.delaySeconds ?? 0) / 60);

    // 3) Checking threshold
    if (delayMinutes <= threshold) {
        return `No notification needed. Delay ${delayMinutes}m <= threshold ${threshold}m.`;
    }

    // 4) Generating AI message
    let aiMessage: string;
    try {
        aiMessage = await generateDelayMessage({
            expectedDelayMinutes: delayMinutes,
            origin: input.route.origin,
            destination: input.route.destination,
            deliveryId: input.deliveryId,
        });
    } catch (err) {
        aiMessage = `We apologize — your delivery (ID: ${input.deliveryId ?? "N/A"}) from ${input.route.origin} to ${input.route.destination} is delayed by approximately ${delayMinutes} minutes.`;
    }

    // 5) Sending notification
    const sendResult = await sendEmailNotification({
        toEmail: recipient,
        subject: `Delivery Delay Notice — ${delayMinutes} minute(s) delay`,
        plainText: aiMessage,
    });

    return sendResult.success
        ? `Notification sent to ${recipient} via ${sendResult.provider}.`
        : `Notification attempt failed via ${sendResult.provider}: ${sendResult.info}`;
}
