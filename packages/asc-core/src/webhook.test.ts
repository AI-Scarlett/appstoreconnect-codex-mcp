import { describe, expect, it } from "vitest";
import { computeWebhookSignature, getWebhookEventId, verifyWebhookSignature } from "./webhook.js";

describe("webhook signatures", () => {
  it("verifies exact HMAC-SHA256 signatures", () => {
    const body = Buffer.from(JSON.stringify({ id: "evt_1" }));
    const signature = computeWebhookSignature("secret", body);

    expect(verifyWebhookSignature("secret", body, signature)).toBe(true);
    expect(verifyWebhookSignature("secret", body, `sha256=${signature}`)).toBe(true);
    expect(verifyWebhookSignature("secret", body, "bad")).toBe(false);
  });

  it("extracts stable event ids", () => {
    expect(getWebhookEventId({ id: "abc" })).toBe("abc");
    expect(getWebhookEventId({ eventId: "def" })).toBe("def");
    expect(getWebhookEventId({ type: "fallback" })).toHaveLength(64);
  });
});
