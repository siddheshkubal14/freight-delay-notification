// scripts/bulkStartWorkflows.ts
// Script to start multiple workflows by calling the service directly (no HTTP)
// Usage: npx ts-node scripts/bulkStartWorkflows.ts

import dotenv from 'dotenv';
dotenv.config();

import { startDelayWorkflowService } from '../services/workflowService';

// Generate test payloads with high chance of delay
const deliveries = Array.from({ length: 1 }).map((_, i) => ({
    deliveryId: `BULK-DEL-${i + 1}`,
    route: {
        origin: 'Hamburg, Germany',
        destination: 'Berlin, Germany',
        // Optionally set a departureTime (unix seconds)
    },
    delayThresholdMinutes: -30, // Low threshold to trigger notification easily
    recipientEmail: process.env.FALLBACK_RECIPIENT_EMAIL || 'test@example.com',
}));

async function startWorkflow(payload: any) {
    try {
        const result = await startDelayWorkflowService(payload);
        return { success: true, result };
    } catch (err) {
        return { success: false, error: err };
    }
}

(async () => {
    console.log(`Starting ${deliveries.length} workflows (direct service call)...`);
    const results = await Promise.all(deliveries.map(startWorkflow));
    results.forEach((result, i) => {
        if (result.success) {
            console.log(`Workflow ${i + 1} started:`, result.result);
        } else {
            console.error(`Workflow ${i + 1} failed:`, result.error);
        }
    });
})();
