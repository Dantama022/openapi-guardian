import { normalizeUrl } from '../utils/http';
import { logger } from '../utils/logger';

export interface DetectedEndpoint {
  url: string;
  path: string;
  source: 'pattern' | 'html' | 'js' | 'probe';
  category: EndpointCategory;
}

export type EndpointCategory =
  | 'api'
  | 'admin'
  | 'graphql'
  | 'internal'
  | 'auth'
  | 'documentation'
  | 'health'
  | 'other';

const SENSITIVE_PATH_PATTERNS: Array<{ pattern: RegExp; category: EndpointCategory }> = [
  { pattern: /\/api\//i, category: 'api' },
  { pattern: /\/api$/i, category: 'api' },
  { pattern: /\/v\d+\//i, category: 'api' },
  { pattern: /\/rest\//i, category: 'api' },
  { pattern: /\/graphql/i, category: 'graphql' },
  { pattern: /\/gql/i, category: 'graphql' },
  { pattern: /\/admin/i, category: 'admin' },
  { pattern: /\/manage/i, category: 'admin' },
  { pattern: /\/dashboard/i, category: 'admin' },
  { pattern: /\/internal/i, category: 'internal' },
  { pattern: /\/private/i, category: 'internal' },
  { pattern: /\/debug/i, category: 'internal' },
  { pattern: /\/actuator/i, category: 'internal' },
  { pattern: /\/metrics/i, category: 'internal' },
  { pattern: /\/login/i, category: 'auth' },
  { pattern: /\/logout/i, category: 'auth' },
  { pattern: /\/auth/i, category: 'auth' },
  { pattern: /\/oauth/i, category: 'auth' },
  { pattern: /\/token/i, category: 'auth' },
  { pattern: /\/swagger/i, category: 'documentation' },
  { pattern: /\/openapi/i, category: 'documentation' },
  { pattern: /\/docs/i, category: 'documentation' },
  { pattern: /\/redoc/i, category: 'documentation' },
  { pattern: /\/health/i, category: 'health' },
  { pattern: /\/status/i, category: 'health' },
  { pattern: /\/ping/i, category: 'health' },
  { pattern: /\/ready/i, category: 'health' },
];

const PROBE_PATHS = [
  '/api',
  '/api/v1',
  '/api/v2',
  '/graphql',
  '/admin',
  '/admin/dashboard',
  '/internal',
  '/internal/api',
  '/actuator',
  '/actuator/health',
  '/actuator/info',
  '/actuator/env',
  '/swagger',
  '/swagger-ui',
  '/swagger-ui.html',
  '/swagger.json',
  '/openapi.json',
  '/openapi.yaml',
  '/api-docs',
  '/v1/api-docs',
  '/docs',
  '/health',
  '/healthz',
  '/status',
  '/metrics',
  '/debug',
  '/.env',
  '/config',
  '/login',
  '/auth/login',
  '/token',
  '/oauth/token',
];

export function detectEndpointsFromUrls(
  urls: string[],
  _baseUrl: string,
): DetectedEndpoint[] {
  const detected: DetectedEndpoint[] = [];
  const seen = new Set<string>();

  for (const url of urls) {
    try {
      const parsed = new URL(url);
      const path = parsed.pathname + (parsed.search ?? '');

      for (const { pattern, category } of SENSITIVE_PATH_PATTERNS) {
        if (pattern.test(path) && !seen.has(url)) {
          seen.add(url);
          detected.push({
            url,
            path,
            source: 'html',
            category,
          });
          break;
        }
      }
    } catch {
      // skip non-URL strings
    }
  }

  logger.debug(`Detected ${detected.length} endpoints from crawled URLs`);
  return detected;
}

export function buildProbeEndpoints(baseUrl: string): DetectedEndpoint[] {
  const probes: DetectedEndpoint[] = [];

  for (const probePath of PROBE_PATHS) {
    const url = normalizeUrl(baseUrl, probePath);
    let category: EndpointCategory = 'other';

    for (const { pattern, category: cat } of SENSITIVE_PATH_PATTERNS) {
      if (pattern.test(probePath)) {
        category = cat;
        break;
      }
    }

    probes.push({
      url,
      path: probePath,
      source: 'probe',
      category,
    });
  }

  logger.debug(`Built ${probes.length} probe endpoints`);
  return probes;
}

export function deduplicateEndpoints(endpoints: DetectedEndpoint[]): DetectedEndpoint[] {
  const seen = new Set<string>();
  return endpoints.filter((ep) => {
    if (seen.has(ep.url)) return false;
    seen.add(ep.url);
    return true;
  });
}
