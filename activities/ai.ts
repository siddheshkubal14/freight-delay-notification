import { log } from "../utils/logger";
import { AI_MSG_PROMPT, API } from "../constants";


export type GenerateMessageParams = {
    expectedDelayMinutes: number;
    origin: string;
    destination: string;
    deliveryId?: string;
};

/**
 * 
 * @param params - details about the delay and route
 * @returns Promise<string> - generated message text
 */
export async function generateDelayMessage(params: GenerateMessageParams): Promise<string> {
    const key = process.env.OPENAI_API_KEY;
    const model = "gpt-4o-mini";

    const fallback = `Hello — we wanted to let you know that the delivery from ${params.origin} to ${params.destination} (ID: ${params.deliveryId ?? "N/A"}) is expected to be delayed by approximately ${params.expectedDelayMinutes} minute(s). We apologize for the inconvenience and will update you if anything changes.`;

    if (!key) {
        log("warn", "[ai] OPENAI_API_KEY not provided — returning fallback message.", "ai");
        return fallback;
    }

    const messages = [
        {
            role: "system",
            content:
                AI_MSG_PROMPT
        },
        {
            role: "user",
            content: `Delivery ID: ${params.deliveryId ?? "N/A"}.
                Origin: ${params.origin}
                Destination: ${params.destination}
                Estimated delay (minutes): ${params.expectedDelayMinutes}

                Write the message now.`
        }
    ];

    try {
        const res = await fetch(API.openai, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${key}`
            },
            body: JSON.stringify({
                model,
                input: messages,
                max_output_tokens: 200
            })
        });

        if (!res.ok) {
            const text = await res.text();
            log("error", `[ai] OpenAI non-200: ${res.status} ${text}`, "ai");
            return fallback;
        }

        const body = await res.json();

        // Responses API standard output shape
        if (Array.isArray(body.output) && body.output.length > 0) {
            const parts: string[] = [];
            for (const item of body.output) {
                if (item?.content) {
                    for (const c of item.content) {
                        if (c?.text) parts.push(c.text);
                    }
                }
            }
            const joined = parts.join(" ").trim();
            if (joined) {
                log("info", "[ai] Generated message (Responses API path).", "ai", { message: joined });
                return joined;
            }
        }

        log("warn", "[ai] Unexpected OpenAI response shape — falling back.", "ai");
        return fallback;
    } catch (err) {
        log("error", "[ai] Error calling OpenAI", "ai", { error: err });
        return fallback;
    }
}

