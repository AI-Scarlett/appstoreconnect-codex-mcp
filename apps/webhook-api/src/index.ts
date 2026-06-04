import { loadAscConfig } from "@asc/asc-core";
import { buildWebhookApi } from "./server.js";

const config = loadAscConfig();

if (!config.webhookSecret) {
  throw new Error("ASC_WEBHOOK_SECRET is required to run webhook-api.");
}

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";
const app = buildWebhookApi({ webhookSecret: config.webhookSecret });

await app.listen({ port, host });
