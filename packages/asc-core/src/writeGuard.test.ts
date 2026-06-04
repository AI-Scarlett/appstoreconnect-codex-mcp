import { describe, expect, it } from "vitest";
import type { AscConfig } from "./config.js";
import { buildConfirmationText, evaluateWriteOperation } from "./writeGuard.js";

const baseConfig: AscConfig = {
  issuerId: "issuer",
  keyId: "key",
  privateKey: "private",
  allowedAppIds: new Set(["123"]),
  enableWriteTools: false,
  requireConfirmation: true
};

describe("write guard", () => {
  it("disables write operations by default", () => {
    const decision = evaluateWriteOperation(baseConfig, {
      operation: "submit_review",
      appId: "123",
      confirmationText: buildConfirmationText("submit_review", "123")
    });

    expect(decision.allowed).toBe(false);
    expect(decision.reason).toContain("disabled");
  });

  it("requires allowlist and exact confirmation when enabled", () => {
    const config = {
      ...baseConfig,
      enableWriteTools: true
    };

    expect(evaluateWriteOperation(config, { operation: "release", appId: "999" }).allowed).toBe(false);
    expect(evaluateWriteOperation(config, { operation: "release", appId: "123", confirmationText: "wrong" }).allowed).toBe(false);
    expect(
      evaluateWriteOperation(config, {
        operation: "release",
        appId: "123",
        confirmationText: buildConfirmationText("release", "123")
      }).allowed
    ).toBe(true);
  });
});
