import { createHash } from "node:crypto";
import type { AscConfig } from "./config.js";

export type WriteOperationRequest = {
  operation: string;
  appId: string;
  confirmationText?: string;
};

export type WriteOperationDecision = {
  allowed: boolean;
  requiredConfirmationText: string;
  reason?: string;
};

export function buildConfirmationText(operation: string, appId: string): string {
  const digest = createHash("sha256").update(`${operation}:${appId}`).digest("hex").slice(0, 8).toUpperCase();
  return `CONFIRM ${operation} ${appId} ${digest}`;
}

export function evaluateWriteOperation(config: AscConfig, request: WriteOperationRequest): WriteOperationDecision {
  const requiredConfirmationText = buildConfirmationText(request.operation, request.appId);

  if (!config.enableWriteTools) {
    return {
      allowed: false,
      requiredConfirmationText,
      reason: "Write tools are disabled. Set ASC_ENABLE_WRITE_TOOLS=true only after operational approval."
    };
  }

  if (!config.allowedAppIds.has(request.appId)) {
    return {
      allowed: false,
      requiredConfirmationText,
      reason: "App is not in ASC_ALLOWED_APP_IDS."
    };
  }

  if (config.requireConfirmation && request.confirmationText !== requiredConfirmationText) {
    return {
      allowed: false,
      requiredConfirmationText,
      reason: "confirmationText does not exactly match the required phrase."
    };
  }

  return {
    allowed: true,
    requiredConfirmationText
  };
}
