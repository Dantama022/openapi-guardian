import { detectEndpointsFromUrls, buildProbeEndpoints, deduplicateEndpoints } from '../src/scanner/endpoint-detector';
import { classifyRisk } from '../src/scanner/risk-classifier';
import type { AuthCheckResult } from '../src/scanner/auth-checker';
import type { DetectedEndpoint } from '../src/scanner/endpoint-detector';

describe('endpoint-detector', () => {
  describe('detectEndpointsFromUrls', () => {
    it('should detect API endpoints from URL list', () => {
      const urls = [
        'https://example.com/api/users',
        'https://example.com/admin/dashboard',
        'https://example.com/graphql',
        'https://example.com/about',
      ];
      const results = detectEndpointsFromUrls(urls, 'https://example.com');
      expect(results.length).toBeGreaterThanOrEqual(3);
      const categories = results.map((r) => r.category);
      expect(categories).toContain('api');
      expect(categories).toContain('admin');
      expect(categories).toContain('graphql');
    });

    it('should not flag non-sensitive paths', () => {
      const urls = ['https://example.com/about', 'https://example.com/contact'];
      const results = detectEndpointsFromUrls(urls, 'https://example.com');
      expect(results.length).toBe(0);
    });

    it('should deduplicate urls', () => {
      const urls = [
        'https://example.com/api/users',
        'https://example.com/api/users',
      ];
      const results = detectEndpointsFromUrls(urls, 'https://example.com');
      expect(results.length).toBe(1);
    });
  });

  describe('buildProbeEndpoints', () => {
    it('should build probe endpoints for known paths', () => {
      const probes = buildProbeEndpoints('https://example.com');
      expect(probes.length).toBeGreaterThan(10);
      const urls = probes.map((p) => p.url);
      expect(urls).toContain('https://example.com/api');
      expect(urls).toContain('https://example.com/graphql');
      expect(urls).toContain('https://example.com/admin');
    });
  });

  describe('deduplicateEndpoints', () => {
    it('should remove duplicate endpoints by URL', () => {
      const ep: DetectedEndpoint = {
        url: 'https://example.com/api',
        path: '/api',
        source: 'probe',
        category: 'api',
      };
      const result = deduplicateEndpoints([ep, ep, ep]);
      expect(result.length).toBe(1);
    });
  });
});

describe('risk-classifier', () => {
  function makeAuthResult(
    overrides: Partial<AuthCheckResult> = {},
    endpointOverrides: Partial<DetectedEndpoint> = {},
  ): AuthCheckResult {
    const endpoint: DetectedEndpoint = {
      url: 'https://example.com/api',
      path: '/api',
      source: 'probe',
      category: 'api',
      ...endpointOverrides,
    };
    return {
      endpoint,
      status: 200,
      authStatus: 'unauthenticated_accessible',
      hasWwwAuthenticate: false,
      hasXFrameOptions: false,
      hasContentSecurityPolicy: false,
      responseTimeMs: 100,
      bodySnippet: '',
      ...overrides,
    };
  }

  it('should classify admin endpoint with no auth as critical or high', () => {
    const result = makeAuthResult({}, { category: 'admin' });
    const risk = classifyRisk(result);
    expect(['critical', 'high']).toContain(risk.level);
  });

  it('should classify 401 response as lower risk', () => {
    const result = makeAuthResult({ status: 401, authStatus: 'requires_auth' });
    const risk = classifyRisk(result);
    expect(['low', 'medium', 'info']).toContain(risk.level);
  });

  it('should classify unreachable endpoint as info', () => {
    const result = makeAuthResult({ status: 0, authStatus: 'unreachable' });
    const risk = classifyRisk(result);
    expect(risk.level).toBe('info');
    expect(risk.score).toBe(0);
  });

  it('should classify not_found endpoint as info', () => {
    const result = makeAuthResult({ status: 404, authStatus: 'not_found' });
    const risk = classifyRisk(result);
    expect(risk.level).toBe('info');
  });

  it('should include reasons in the risk score', () => {
    const result = makeAuthResult({});
    const risk = classifyRisk(result);
    expect(risk.reasons.length).toBeGreaterThan(0);
  });

  it('should flag graphql unauthenticated as high or critical', () => {
    const result = makeAuthResult({}, { category: 'graphql' });
    const risk = classifyRisk(result);
    expect(['critical', 'high']).toContain(risk.level);
  });
});
