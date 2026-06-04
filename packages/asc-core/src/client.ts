import { mapAscResponseError } from "./errors.js";
import type { JsonApiListResponse, JsonApiSingleResponse } from "./types.js";

export type TokenProvider = () => Promise<string>;

export type AscApiClientOptions = {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  tokenProvider: TokenProvider;
};

export class AscApiClient {
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly tokenProvider: TokenProvider;

  constructor(options: AscApiClientOptions) {
    this.baseUrl = options.baseUrl ?? "https://api.appstoreconnect.apple.com";
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.tokenProvider = options.tokenProvider;
  }

  async get<T>(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<T> {
    const response = await this.request(path, query);
    return (await response.json()) as T;
  }

  async listAll<T>(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<T[]> {
    const firstUrl = this.buildUrl(path, query);
    const results: T[] = [];
    let nextUrl: string | undefined = firstUrl.toString();

    while (nextUrl) {
      const response: JsonApiListResponse<T> = await this.fetchJsonApi<JsonApiListResponse<T>>(nextUrl);
      results.push(...response.data);
      nextUrl = response.links?.next;
    }

    return results;
  }

  async getSingle<T>(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<T> {
    const response = await this.get<JsonApiSingleResponse<T>>(path, query);
    return response.data;
  }

  async getList<T>(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<T[]> {
    const response = await this.get<JsonApiListResponse<T>>(path, query);
    return response.data;
  }

  private async fetchJsonApi<T>(url: string): Promise<T> {
    const token = await this.tokenProvider();
    const response = await this.fetchImpl(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw await mapAscResponseError(response);
    }

    return (await response.json()) as T;
  }

  private async request(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<Response> {
    const url = this.buildUrl(path, query);
    const token = await this.tokenProvider();
    const response = await this.fetchImpl(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw await mapAscResponseError(response);
    }

    return response;
  }

  private buildUrl(path: string, query?: Record<string, string | number | boolean | undefined>): URL {
    const url = new URL(path, this.baseUrl);

    for (const [key, value] of Object.entries(query ?? {})) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }

    return url;
  }
}
