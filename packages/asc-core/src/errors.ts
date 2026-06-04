export class AscApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown
  ) {
    super(message);
    this.name = "AscApiError";
  }
}

export async function mapAscResponseError(response: Response): Promise<AscApiError> {
  const text = await response.text();
  let body: unknown = text;

  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }

  const message = `App Store Connect API request failed with HTTP ${response.status}`;
  return new AscApiError(message, response.status, body);
}
