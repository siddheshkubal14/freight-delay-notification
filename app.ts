import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import { Router } from "express";
import { log } from "./utils/logger";

import authMiddleware from "./middlewares/auth";
import errorHandler from "./middlewares/errorHandler";
import corsOptions from "./middlewares/corsOptions";
import limiter from "./middlewares/rateLimiter";

import workflowRouter from "./routes/workflow";

export default async (): Promise<Application> => {
    const app = express();

    // Middleware
    app.use(cors(corsOptions));
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use(helmet());
    app.use(limiter);

    // Router setup
    const router = Router();

    // Healthcheck
    router.get("/healthcheck", (req, res) => {
        res.status(200).json({ message: "healthy" });
    });

    // Middleware chain

    // Authentication middleware
    // To allow unauthenticated access to some routes, we can apply authMiddleware selectively
    router.use(authMiddleware);

    // Workflow API routes
    router.use("/api", workflowRouter);

    // Attaching router and error handler
    app.use("/", router);
    app.use(errorHandler);


    return app;
};

// Global exception handling
process.on("uncaughtException", (error: Error) => {
    log("error", "Uncaught Exception", '', error);
});

process.on("unhandledRejection", (reason: unknown) => {
    log("error", "Unhandled Rejection", '', reason);
});
