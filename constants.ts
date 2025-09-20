export const WEBSOCKET_URL = process.env.WEBSOCKET_URL ?? "ws://localhost:8765";
export const CANDLE_INTERVAL = "hourly";
export const ERROR_MESSAGES = {
    TOO_MANY_REQUESTS: "Too many requests, please try again later.",
    UNAUTHORIZED: "Unauthorized access.",
    INTERNAL_SERVER_ERROR: "Something went wrong. Please try again.",
    VALIDATION_ERROR: "Validation error.",
    CORS_ERROR: "CORS error: Access denied."
};
export const API = {
    openai: "https://api.openai.com/v1/responses",
    sendgrid: "https://api.sendgrid.com/v3/mail/send",
    GOOGLE_DIRECTIONS: "https://maps.googleapis.com/maps/api/directions/json"
};

export const AI_MSG_PROMPT = "You are a friendly customer service assistant for a freight company called 'Siddhesh Corp'. Write a short, polite, human message for a customer that explains a delay, provides the estimated delay time in minutes, apologises, and suggests next steps the customer can expect. Keep it under 70 words.";