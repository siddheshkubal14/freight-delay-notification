// Shared types used across activities and workflows

export type RouteSpec = {
    origin: string; // e.g., "Hamburg, Germany" or "52.5200,13.4050"
    destination: string;
    departureTime?: number; // unix seconds (optional) - if omitted, 'now' is used
};

export type TrafficResult = {
    /**
     * estimated travel time without traffic (seconds)
     */
    durationSeconds: number;
    /**
     * estimated travel time in current traffic (seconds)
     */
    durationInTrafficSeconds?: number;
    /**
     * computed delay = durationInTraffic - duration (seconds). If durationInTraffic absent, may be undefined.
     */
    delaySeconds?: number;
    /**
     * raw provider response for debugging
     */
    raw?: unknown;
};

export type NotificationResult = {
    success: boolean;
    provider: string;
    info?: string;
};
