import { Router } from "express";
import dotenv from "dotenv";
import startDelayWorkflowController from "../controllers/workflowController";

dotenv.config();

const workflowRouter = Router();

workflowRouter.post("/start-delay-workflow", async (req, res, next) => {
    await startDelayWorkflowController(req, res, next);
});

export default workflowRouter;
