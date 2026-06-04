import { describe, expect, it } from "vitest";
import { computeWebhookSignature } from "@asc/asc-core";
import { buildWebhookApi } from "./server.js";

describe("webhook API", () => {
  it("rejects invalid signatures before accepting payloads", async () => {
    const app = buildWebhookApi({ webhookSecret: "secret" });
    const response = await app.inject({
      method: "POST",
      url: "/webhooks/app-store-connect",
      headers: {
        "content-type": "application/json",
        "x-apple-signature": "bad"
      },
      payload: JSON.stringify({ id: "evt_1" })
    });

    expect(response.statusCode).toBe(401);
  });

  it("accepts signed events idempotently", async () => {
    const app = buildWebhookApi({ webhookSecret: "secret" });
    const payload = Buffer.from(JSON.stringify({ id: "evt_1", type: "appStoreVersionStateChanged" }));
    const signature = computeWebhookSignature("secret", payload);

    const first = await app.inject({
      method: "POST",
      url: "/webhooks/app-store-connect",
      headers: {
        "content-type": "application/json",
        "x-apple-signature": signature
      },
      payload
    });
    const second = await app.inject({
      method: "POST",
      url: "/webhooks/app-store-connect",
      headers: {
        "content-type": "application/json",
        "x-apple-signature": signature
      },
      payload
    });

    expect(first.statusCode).toBe(202);
    expect(first.json()).toMatchObject({ accepted: true, duplicate: false, eventId: "evt_1" });
    expect(second.json()).toMatchObject({ accepted: true, duplicate: true, eventId: "evt_1" });
  });
});
