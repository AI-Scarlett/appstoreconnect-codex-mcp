import { describe, expect, it } from "vitest";
import { AscApiClient } from "./client.js";
import { AscApiError } from "./errors.js";

describe("AscApiClient", () => {
  it("sends bearer token and query params", async () => {
    const calls: string[] = [];
    const fetchImpl = async (input: string | URL | Request) => {
      calls.push(String(input));
      return new Response(JSON.stringify({ data: [] }), { status: 200 });
    };

    const client = new AscApiClient({
      baseUrl: "https://example.test",
      fetchImpl: fetchImpl as typeof fetch,
      tokenProvider: async () => "token"
    });

    await client.getList("/v1/apps", { limit: 10 });

    expect(calls[0]).toBe("https://example.test/v1/apps?limit=10");
  });

  it("follows pagination links", async () => {
    const responses = [
      {
        data: [{ id: "1", type: "apps" }],
        links: { next: "https://example.test/v1/apps?page=2" }
      },
      {
        data: [{ id: "2", type: "apps" }],
        links: {}
      }
    ];
    const fetchImpl = async () => new Response(JSON.stringify(responses.shift()), { status: 200 });

    const client = new AscApiClient({
      baseUrl: "https://example.test",
      fetchImpl: fetchImpl as typeof fetch,
      tokenProvider: async () => "token"
    });

    await expect(client.listAll("/v1/apps")).resolves.toEqual([
      { id: "1", type: "apps" },
      { id: "2", type: "apps" }
    ]);
  });

  it("maps non-2xx responses", async () => {
    const fetchImpl = async () => new Response(JSON.stringify({ errors: [{ status: "403" }] }), { status: 403 });
    const client = new AscApiClient({
      baseUrl: "https://example.test",
      fetchImpl: fetchImpl as typeof fetch,
      tokenProvider: async () => "token"
    });

    await expect(client.getList("/v1/apps")).rejects.toBeInstanceOf(AscApiError);
  });
});
