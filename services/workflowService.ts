
import { Connection, WorkflowClient } from "@temporalio/client";
import { delayWorkflow } from "../workflows/delayWorkflow";
import { log } from "../utils/logger";
import config from "../config";


/**
 * 
 * @param input - workflow input: deliveryId, route, delayThresholdMinutes, recipientEmail
 * @returns Promise with runId, workflowId, and status
 */
export async function startDelayWorkflowService(input: {
    deliveryId?: string;
    route: { origin: string; destination: string; departureTime?: number };
    delayThresholdMinutes?: number;
    recipientEmail?: string;
}): Promise<{ runId: string; workflowId: string; status: string }> {
    try {
        log("info", "Connecting to Temporal server", "workflowService", { address: config.temporal.address });

        const connection = await Connection.connect({ address: config.temporal.address });
        const client = new WorkflowClient({ connection });
        log("info", "Starting delayWorkflow", "workflowService", { input });

        const handle = await client.start(delayWorkflow, {
            args: [input],
            taskQueue: config.temporal.taskQueue,
            workflowId: `delay-${input.deliveryId ?? "noid"}-${Date.now()}`
        });
        return {
            runId: handle.firstExecutionRunId,
            workflowId: handle.workflowId,
            status: "started"
        };
    } catch (err) {
        log("error", "Error in startDelayWorkflowService", "workflowService", { error: err });
        throw err;
    }
}