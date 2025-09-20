import dotenv from "dotenv";
dotenv.config();

const config = {
    port: parseInt(process.env.PORT ?? "4000", 10),
    apiKey: process.env.API_KEY ?? "",
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(",").map(origin => origin.trim()) || [],
    temporal: {
        address: process.env.TEMPORAL_ADDRESS ?? "localhost:7233",
        namespace: process.env.TEMPORAL_NAMESPACE ?? "default",
        taskQueue: process.env.TEMPORAL_TASK_QUEUE ?? "freight-delay-queue",
        maxConcurrentActivityTaskExecutions: process.env.TEMPORAL_MAX_CONCURRENT_ACTIVITIES ?? 5,
        maxConcurrentWorkflowTaskExecutions: process.env.TEMPORAL_MAX_CONCURRENT_WORKFLOWS ?? 2
    },
    googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY ?? "",
    openAiApiKey: process.env.OPENAI_API_KEY ?? "",
    sendGridApiKey: process.env.SENDGRID_API_KEY ?? "",
    fromEmail: process.env.FROM_EMAIL ?? "no-reply@test.com",
    fallbackRecipientEmail: process.env.FALLBACK_RECIPIENT_EMAIL ?? "test@test.com",
    rateLimit: {
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? "900000", 10), // 15 min default
        max: parseInt(process.env.RATE_LIMIT_MAX ?? "100", 10)
    }
};

export default config;
