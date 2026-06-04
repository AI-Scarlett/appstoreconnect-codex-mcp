import Fastify, { type FastifyInstance } from "fastify";
import {
  getWebhookEventId,
  InMemoryWebhookEventStore,
  type WebhookEventStore,
  verifyWebhookSignature
} from "@asc/asc-core";

export type WebhookApiOptions = {
  webhookSecret: string;
  eventStore?: WebhookEventStore;
};

export function buildWebhookApi(options: WebhookApiOptions): FastifyInstance {
  const eventStore = options.eventStore ?? new InMemoryWebhookEventStore();
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL ?? "info"
    }
  });

  app.addContentTypeParser("application/json", { parseAs: "buffer" }, (_request, body, done) => {
    done(null, body);
  });

  app.get("/healthz", async () => ({ ok: true }));

  app.post("/webhooks/app-store-connect", async (request, reply) => {
    const rawBody = Buffer.isBuffer(request.body) ? request.body : Buffer.from("");
    const signatureHeader = request.headers["x-apple-signature"];
    const signature = Array.isArray(signatureHeader) ? signatureHeader[0] : signatureHeader;

    if (!verifyWebhookSignature(options.webhookSecret, rawBody, signature)) {
      return reply.code(401).send({ error: "Invalid webhook signature" });
    }

    let payload: unknown;
    try {
      payload = JSON.parse(rawBody.toString("utf8"));
    } catch {
      return reply.code(400).send({ error: "Invalid JSON body" });
    }

    const eventId = getWebhookEventId(payload);
    const duplicate = await eventStore.has(eventId);

    if (!duplicate) {
      await eventStore.save({
        id: eventId,
        receivedAt: new Date().toISOString(),
        payload
      });
    }

    return reply.code(202).send({
      accepted: true,
      duplicate,
      eventId
    });
  });

  return app;
}
