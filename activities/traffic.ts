import fetch from "cross-fetch";
import { z } from "zod";
import type { TrafficResult } from "../types";
import config from "../config";
import { log } from "../utils/logger";
import { getTrafficRouteSchema } from "../validation/getTrafficRouteSchema";
import { API } from "../constants";

function secToMinRounded(sec?: number): number | undefined {
    if (typeof sec !== "number") return undefined;
    return Math.round(sec / 60);
}

export type RouteSpec = z.infer<typeof getTrafficRouteSchema>;


/**
 * 
 * @param route - route details: origin, destination, departureTime (optional)
 * @returns Promise<TrafficResult> - traffic info including durations and delay
 */
export async function getTrafficForRoute(route: unknown): Promise<TrafficResult> {
    // Validate input using Zod
    const parseResult = getTrafficRouteSchema.safeParse(route);
    if (!parseResult.success) {
        log(
            "warn",
            "[traffic] Invalid route input",
            "traffic",
            { input: route, errors: parseResult.error.format() }
        );

        // missing origin/destination vs. invalid object
        if (
            typeof route === "object" &&
            route !== null &&
            ('origin' in route || 'destination' in route)
        ) {
            throw new Error("Route must include origin and destination");
        }
        throw new Error("Invalid route input");
    }

    const { origin, destination, departureTime } = parseResult.data;

    // Using mock if no Google API key
    const googleKey = config.googleMapsApiKey;
    if (!googleKey) {
        log(
            "warn",
            "[traffic] GOOGLE_MAPS_API_KEY missing; using mock traffic result",
            "traffic"
        );
        const baseMin = 30 + Math.floor(Math.random() * 150);
        const delayMin = Math.floor(Math.random() * 90);
        const mock: TrafficResult = {
            durationSeconds: baseMin * 60,
            durationInTrafficSeconds: (baseMin + delayMin) * 60,
            delaySeconds: delayMin * 60,
            raw: { mock: true, baseMin, delayMin } as unknown
        };
        log("info", "[traffic] mock result", "traffic", mock.raw);
        return mock;
    }

    // Building Google Directions API URL
    const url = new URL(API.GOOGLE_DIRECTIONS);
    url.searchParams.set("origin", origin);
    url.searchParams.set("destination", destination);
    url.searchParams.set("departure_time", departureTime ?? "now");
    url.searchParams.set("key", googleKey);

    log("info", "[traffic] Requesting Google Directions", "traffic", { url: url.toString() });

    const res = await fetch(url.toString());
    if (!res.ok) {
        const text = await res.text();
        log("error", "[traffic] Google Directions returned non-200", "traffic", { status: res.status, text });
        throw new Error(`Google Directions API error: ${res.status}`);
    }

    const body = await res.json();
    if (body.status !== "OK") {
        log("error", "[traffic] Google Directions status not OK", "traffic", { status: body.status, error_message: body.error_message });
        throw new Error(`Google Directions error: ${body.status} ${body.error_message || ""}`);
    }

    const leg = body.routes?.[0]?.legs?.[0];
    if (!leg) {
        log("error", "[traffic] No route/leg in response", "traffic", body);
        throw new Error("No route data found from traffic provider");
    }

    const durationSeconds = leg.duration?.value;
    const durationInTrafficSeconds = leg.duration_in_traffic?.value ?? undefined;
    const delaySeconds =
        typeof durationInTrafficSeconds === "number" && typeof durationSeconds === "number"
            ? durationInTrafficSeconds - durationSeconds
            : undefined;

    log(
        "info",
        "[traffic] Delay computation",
        "traffic",
        {
            durationsMin: secToMinRounded(durationSeconds),
            inTrafficMin: secToMinRounded(durationInTrafficSeconds),
            delayMin: secToMinRounded(delaySeconds)
        }
    );

    return { durationSeconds, durationInTrafficSeconds, delaySeconds, raw: body };
}
