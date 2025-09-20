import { expect } from "chai";
import { sendEmailNotification } from "../activities/notify";
import config from "../config";

// Helper to reset config before each test
function resetConfig() {
    config.sendGridApiKey = ""; // force mock path
    config.fromEmail = "no-reply@example.com"; // ensure fromEmail exists
}

describe("sendEmailNotification", () => {
    beforeEach(() => {
        resetConfig();
    });

    it("should mock send if SENDGRID_API_KEY is missing", async () => {
        const params = {
            toEmail: "test@example.com",
            plainText: "Hello"
        };
        const result = await sendEmailNotification(params);
        expect(result).to.have.property("provider", "mock");
        expect(result.success).to.be.true;
        expect(result.info).to.include("Mock send");
    });
    it("should fail validation for missing toEmail", async () => {
        const params = {
            plainText: "Hello"
        };
        try {
            await sendEmailNotification(params);
            throw new Error("Expected to throw");
        } catch (err) {
            expect((err as Error).message).to.include("Validation failed");
        }
    });
    it("should fail validation for invalid email", async () => {
        const params = {
            toEmail: "invalid-email",
            plainText: "Hello"
        };
        try {
            await sendEmailNotification(params);
            throw new Error("Expected to throw");
        } catch (err) {
            expect((err as Error).message).to.include("Validation failed");
        }
    });

    it("should fail validation for missing content", async () => {
        const params = {
            toEmail: "test@example.com",
        };
        try {
            await sendEmailNotification(params);
            throw new Error("Expected to throw");
        } catch (err) {
            expect((err as Error).message).to.include("Validation failed");
        }
    });

    it("should succeed if html is provided instead of plainText", async () => {
        const params = {
            toEmail: "test@example.com",
            html: "<p>Hello</p>"
        };
        const result = await sendEmailNotification(params);
        expect(result).to.have.property("provider", "mock");
        expect(result.success).to.be.true;
        expect(result.info).to.include("Mock send");
    });
});
