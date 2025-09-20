import { expect } from "chai";
import { getTrafficForRoute } from "../activities/traffic";
import config from "../config";

// Type guard for mock raw response
function isMockRaw(raw: unknown): raw is { mock: boolean;[key: string]: any } {
    return typeof raw === "object" && raw !== null && "mock" in raw;
}

describe("getTrafficForRoute", () => {
    beforeEach(() => {
        // Ensure mock path is used
        config.googleMapsApiKey = "";
    });

    it("should throw if origin or destination is missing", async () => {
        try {
            await getTrafficForRoute({ origin: "", destination: "" });
            throw new Error("Expected to throw, but did not");
        } catch (err: any) {
            expect(err.message).to.include("Route must include origin and destination");
        }
    });

    it("should return mock data if GOOGLE_MAPS_API_KEY is missing", async () => {
        const route = { origin: "A", destination: "B" };
        const result = await getTrafficForRoute(route);
        expect(result.delaySeconds).to.be.a("number");
        if (isMockRaw(result.raw)) expect(result.raw.mock).to.be.true;
    });

    it("should handle missing departureTime gracefully", async () => {
        const route: any = { origin: "Origin", destination: "Destination" }; // no departureTime
        const result = await getTrafficForRoute(route);
        expect(result.delaySeconds).to.be.a("number");
        if (isMockRaw(result.raw)) expect(result.raw.mock).to.be.true;
    });
});
