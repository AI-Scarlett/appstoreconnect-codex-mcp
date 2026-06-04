import { createHmac, timingSafeEqual } from "node:crypto";

export type StoredWebhookEvent = {
  id: string;
  receivedAt: string;
  payload: unknown;
};

export interface WebhookEventStore {
  has(eventId: string): Promise<boolean>;
  save(event: StoredWebhookEvent): Promise<void>;
}

export class InMemoryWebhookEventStore implements WebhookEventStore {
  private readonly events = new Map<string, StoredWebhookEvent>();

  async has(eventId: string): Promise<boolean> {
    return this.events.has(eventId);
  }

  async save(event: StoredWebhookEvent): Promise<void> {
    this.events.set(event.id, event);
  }
}

export function computeWebhookSignature(secret: string, body: Buffer): string {
  return createHmac("sha256", secret).update(body).digest("hex");
}

export function verifyWebhookSignature(secret: string, body: Buffer, signatureHeader: string | undefined): boolean {
  if (!signatureHeader) {
    return false;
  }

  const expected = computeWebhookSignature(secret, body);
  const provided = normalizeSignature(signatureHeader);
  const expectedBuffer = Buffer.from(expected, "hex");
  const providedBuffer = Buffer.from(provided, "hex");

  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, providedBuffer);
}

export function getWebhookEventId(payload: unknown): string {
  if (typeof payload === "object" && payload !== null) {
    const record = payload as Record<string, unknown>;
    const id = record.id ?? record.eventId ?? record.uuid;

    if (typeof id === "string" && id.length > 0) {
      return id;
    }
  }

  return createHmac("sha256", "asc-webhook-event-id").update(JSON.stringify(payload)).digest("hex");
}

function normalizeSignature(signatureHeader: string): string {
  const trimmed = signatureHeader.trim();
  return trimmed.startsWith("sha256=") ? trimmed.slice("sha256=".length) : trimmed;
}
