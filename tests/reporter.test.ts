import { generateJsonReport } from '../src/reporters/json-reporter';
import { buildReport } from '../src/reporters/report-builder';
import type { CrawlResult } from '../src/scanner/crawler';
import type { ScanFinding } from '../src/scanner/risk-classifier';

function makeCrawlResult(overrides: Partial<CrawlResult> = {}): CrawlResult {
  return {
    baseUrl: 'https://example.com',
    discoveredUrls: [],
    htmlLinks: [],
    jsLinks: [],
    rawHtml: '',
    ...overrides,
  };
}

function makeFindings(): ScanFinding[] {
  return [
    {
      authResult: {
        endpoint: {
          url: 'https://example.com/api',
          path: '/api',
          source: 'probe',
          category: 'api',
        },
        status: 200,
        authStatus: 'unauthenticated_accessible',
        hasWwwAuthenticate: false,
        hasXFrameOptions: false,
        hasContentSecurityPolicy: false,
        responseTimeMs: 120,
        bodySnippet: '{"users": []}',
      },
      risk: {
        level: 'high',
        score: 70,
        reasons: ['Endpoint returned HTTP 200 without any authentication headers'],
      },
    },
    {
      authResult: {
        endpoint: {
          url: 'https://example.com/health',
          path: '/health',
          source: 'probe',
          category: 'health',
        },
        status: 401,
        authStatus: 'requires_auth',
        hasWwwAuthenticate: true,
        hasXFrameOptions: false,
        hasContentSecurityPolicy: false,
        responseTimeMs: 80,
        bodySnippet: 'Unauthorized',
      },
      risk: {
        level: 'info',
        score: 5,
        reasons: ['Endpoint correctly enforces authentication (HTTP 401)'],
      },
    },
  ];
}

describe('report-builder', () => {
  it('should compute correct summary counts', () => {
    const findings = makeFindings();
    const report = buildReport('https://example.com', makeCrawlResult(), findings, 500);

    expect(report.summary.totalEndpointsTested).toBe(2);
    expect(report.summary.accessible).toBe(1);
    expect(report.summary.requiresAuth).toBe(1);
    expect(report.summary.byCriticality.high).toBe(1);
    expect(report.summary.byCriticality.info).toBe(1);
  });

  it('should include correct meta information', () => {
    const report = buildReport('https://example.com', makeCrawlResult(), [], 1000);
    expect(report.meta.targetUrl).toBe('https://example.com');
    expect(report.meta.durationMs).toBe(1000);
    expect(report.meta.version).toBe('1.0.0');
    expect(report.meta.scannedAt).toBeTruthy();
  });
});

describe('json-reporter', () => {
  it('should produce valid JSON output', () => {
    const findings = makeFindings();
    const report = buildReport('https://example.com', makeCrawlResult(), findings, 500);
    const json = generateJsonReport(report);

    expect(() => {
      JSON.parse(json);
    }).not.toThrow();
    const parsed = JSON.parse(json) as typeof report;
    expect(parsed.meta.targetUrl).toBe('https://example.com');
    expect(parsed.findings.length).toBe(2);
  });

  it('should produce compact JSON when pretty=false', () => {
    const report = buildReport('https://example.com', makeCrawlResult(), [], 100);
    const json = generateJsonReport(report, { pretty: false });
    expect(json).not.toContain('\n');
  });
});
