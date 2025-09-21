/**
 * worker.ts
 *
 * Starts a Temporal worker that registers the workflow and activities.
 */

import { Worker, NativeConnection } from "@temporalio/worker";
import * as activities from "./activities";
import config from "./config";
import { log } from "./utils/logger";

async function run() {
    const connection = await NativeConnection.connect({
        address: process.env.TEMPORAL_ADDRESS || "temporal:7233"
    });
    const worker = await Worker.create({
        connection: connection,
        // Load all workflows from the workflows folder
        workflowsPath: require.resolve("./workflows/delayWorkflow"),
        activities,
        taskQueue: config.temporal.taskQueue,

        // Concurrency controls
        maxConcurrentActivityTaskExecutions: 5,
        maxConcurrentWorkflowTaskExecutions: 2,

        // Optional safeguard: ignore disallowed modules if they leak into workflows
        bundlerOptions: {
            ignoreModules: [
                "os",
                "http",
                "https",
                "fs",
                "path",
                "zlib",
                "events",
                "buffer",
                "string_decoder",
            ],
        },
    });

    log("info",
        `Temporal worker starting (taskQueue=${config.temporal.taskQueue})...`
    );
    await worker.run();
}

run().catch((err) => {
    console.error("Worker failed to start:", err);
    process.exit(1);
});
