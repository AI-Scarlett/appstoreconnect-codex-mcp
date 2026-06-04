import { readFileSync } from "node:fs";
import { z } from "zod";

const envSchema = z.object({
  ASC_ISSUER_ID: z.string().min(1).optional(),
  ASC_KEY_ID: z.string().min(1).optional(),
  ASC_PRIVATE_KEY_PATH: z.string().min(1).optional(),
  ASC_PRIVATE_KEY_BASE64: z.string().min(1).optional(),
  ASC_ALLOWED_APP_IDS: z.string().optional().default(""),
  ASC_ENABLE_WRITE_TOOLS: z.string().optional().default("false"),
  ASC_REQUIRE_CONFIRMATION: z.string().optional().default("true"),
  ASC_WEBHOOK_SECRET: z.string().min(1).optional(),
  SLACK_WEBHOOK_URL: z.string().url().optional()
});

export type AscConfig = {
  issuerId?: string;
  keyId?: string;
  privateKey?: string;
  allowedAppIds: Set<string>;
  enableWriteTools: boolean;
  requireConfirmation: boolean;
  webhookSecret?: string;
  slackWebhookUrl?: string;
};

function parseBoolean(value: string): boolean {
  return value.toLowerCase() === "true";
}

export function loadAscConfig(env: NodeJS.ProcessEnv = process.env): AscConfig {
  const parsed = envSchema.parse(env);
  const privateKey = loadPrivateKey(parsed.ASC_PRIVATE_KEY_PATH, parsed.ASC_PRIVATE_KEY_BASE64);

  return {
    issuerId: parsed.ASC_ISSUER_ID,
    keyId: parsed.ASC_KEY_ID,
    privateKey,
    allowedAppIds: new Set(
      parsed.ASC_ALLOWED_APP_IDS.split(",")
        .map((id) => id.trim())
        .filter(Boolean)
    ),
    enableWriteTools: parseBoolean(parsed.ASC_ENABLE_WRITE_TOOLS),
    requireConfirmation: parseBoolean(parsed.ASC_REQUIRE_CONFIRMATION),
    webhookSecret: parsed.ASC_WEBHOOK_SECRET,
    slackWebhookUrl: parsed.SLACK_WEBHOOK_URL
  };
}

export function requireApiConfig(config: AscConfig): Required<Pick<AscConfig, "issuerId" | "keyId" | "privateKey">> {
  if (!config.issuerId || !config.keyId || !config.privateKey) {
    throw new Error("Missing App Store Connect API credentials. Set ASC_ISSUER_ID, ASC_KEY_ID, and ASC_PRIVATE_KEY_PATH or ASC_PRIVATE_KEY_BASE64.");
  }

  return {
    issuerId: config.issuerId,
    keyId: config.keyId,
    privateKey: config.privateKey
  };
}

function loadPrivateKey(path?: string, base64?: string): string | undefined {
  if (base64) {
    return Buffer.from(base64, "base64").toString("utf8");
  }

  if (path) {
    return readFileSync(path, "utf8");
  }

  return undefined;
}
