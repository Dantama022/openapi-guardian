import axios, { AxiosResponse, AxiosRequestConfig } from 'axios';
import { logger } from './logger';

export interface HttpResponse {
  url: string;
  status: number;
  headers: Record<string, string>;
  body: string;
  responseTimeMs: number;
}

const DEFAULT_TIMEOUT_MS = 10_000;
const DEFAULT_USER_AGENT =
  'OpenAPI-Guardian/1.0 (security-scanner; https://github.com/your-org/openapi-guardian)';

export async function httpGet(
  url: string,
  options: AxiosRequestConfig = {},
): Promise<HttpResponse> {
  const start = Date.now();

  try {
    const response: AxiosResponse<string> = await axios.get<string>(url, {
      timeout: DEFAULT_TIMEOUT_MS,
      headers: {
        'User-Agent': DEFAULT_USER_AGENT,
        ...options.headers,
      },
      validateStatus: () => true, // never throw on non-2xx — we inspect status ourselves
      maxRedirects: 5,
      responseType: 'text',
      ...options,
    });

    const responseTimeMs = Date.now() - start;

    const headers: Record<string, string> = {};
    for (const [key, value] of Object.entries(response.headers)) {
      if (typeof value === 'string') {
        headers[key] = value;
      } else if (Array.isArray(value)) {
        headers[key] = value.join(', ');
      }
    }

    return {
      url,
      status: response.status,
      headers,
      body: typeof response.data === 'string' ? response.data : JSON.stringify(response.data),
      responseTimeMs,
    };
  } catch (err: unknown) {
    const elapsed = Date.now() - start;
    const message = err instanceof Error ? err.message : String(err);
    logger.debug(`HTTP error for ${url}: ${message}`);
    return {
      url,
      status: 0,
      headers: {},
      body: '',
      responseTimeMs: elapsed,
    };
  }
}

export function normalizeUrl(base: string, path: string): string {
  try {
    return new URL(path, base).toString();
  } catch {
    return path;
  }
}

export function extractBaseUrl(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return url;
  }
}
