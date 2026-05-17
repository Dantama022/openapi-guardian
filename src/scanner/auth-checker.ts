import { httpGet, HttpResponse } from '../utils/http';
import { DetectedEndpoint } from './endpoint-detector';
import { logger } from '../utils/logger';

export type AuthStatus =
  | 'unauthenticated_accessible'
  | 'requires_auth'
  | 'not_found'
  | 'server_error'
  | 'unreachable'
  | 'unknown';

export interface AuthCheckResult {
  endpoint: DetectedEndpoint;
  status: number;
  authStatus: AuthStatus;
  hasWwwAuthenticate: boolean;
  hasXFrameOptions: boolean;
  hasContentSecurityPolicy: boolean;
  responseTimeMs: number;
  bodySnippet: string;
}

const AUTH_REQUIRED_STATUSES = new Set([401, 403]);
const NOT_FOUND_STATUSES = new Set([404, 410]);
const SERVER_ERROR_STATUSES = new Set([500, 502, 503, 504]);

const BODY_SNIPPET_MAX = 200;

export async function checkEndpointAuth(
  endpoint: DetectedEndpoint,
): Promise<AuthCheckResult> {
  logger.debug(`Checking auth for ${endpoint.url}`);

  const response = await httpGet(endpoint.url);
  return buildAuthResult(endpoint, response);
}

export async function checkEndpointsAuth(
  endpoints: DetectedEndpoint[],
  concurrency = 5,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _concurrency = concurrency,
): Promise<AuthCheckResult[]> {
  const results: AuthCheckResult[] = [];
  const chunks = chunkArray(endpoints, concurrency);

  for (const chunk of chunks) {
    const settled = await Promise.allSettled(chunk.map((ep) => checkEndpointAuth(ep)));
    for (const result of settled) {
      if (result.status === 'fulfilled') {
        results.push(result.value);
      }
    }
  }

  return results;
}

function buildAuthResult(
  endpoint: DetectedEndpoint,
  response: HttpResponse,
): AuthCheckResult {
  const hasWwwAuthenticate = 'www-authenticate' in response.headers;
  const hasXFrameOptions = 'x-frame-options' in response.headers;
  const hasContentSecurityPolicy = 'content-security-policy' in response.headers;
  const bodySnippet = response.body.slice(0, BODY_SNIPPET_MAX).replace(/\s+/g, ' ').trim();

  let authStatus: AuthStatus;

  if (response.status === 0) {
    authStatus = 'unreachable';
  } else if (response.status === 200) {
    authStatus = 'unauthenticated_accessible';
  } else if (AUTH_REQUIRED_STATUSES.has(response.status)) {
    authStatus = 'requires_auth';
  } else if (NOT_FOUND_STATUSES.has(response.status)) {
    authStatus = 'not_found';
  } else if (SERVER_ERROR_STATUSES.has(response.status)) {
    authStatus = 'server_error';
  } else {
    authStatus = 'unknown';
  }

  return {
    endpoint,
    status: response.status,
    authStatus,
    hasWwwAuthenticate,
    hasXFrameOptions,
    hasContentSecurityPolicy,
    responseTimeMs: response.responseTimeMs,
    bodySnippet,
  };
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}
