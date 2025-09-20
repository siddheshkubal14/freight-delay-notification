import { Request, Response, NextFunction } from "express";
import { startDelayWorkflowService } from "../services/workflowService";
import { log } from "../utils/logger";
import { startDelayWorkflowSchema } from "../validation/startDelayWorkflowSchema";
import { ERROR_MESSAGES } from "../constants";

export default async function startDelayWorkflowController(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        // Validating request body
        const parseResult = startDelayWorkflowSchema.safeParse(req.body);
        if (!parseResult.success) {
            log("warn", "Validation failed for startDelayWorkflow request", '', {
                errors: parseResult.error
            });
            res.status(400).json({
                error: ERROR_MESSAGES.VALIDATION_ERROR,
                details: parseResult.error
            });
            return;
        }

        const validatedBody = parseResult.data;
        log("info", "Received request to start delay workflow", "workflowController", { body: validatedBody });

        // Starting workflow service
        const result = await startDelayWorkflowService(validatedBody);
        log("info", "Workflow started successfully", "workflowController", { result });

        res.status(200).json(result);
    } catch (err) {
        log("error", "Failed to start workflow", "workflowController", { error: err });
        next({
            error: "Failed to start workflow",
            details: err instanceof Error ? err.message : String(err)
        });
    }
}
