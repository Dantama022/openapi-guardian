import { ScanFinding } from '../scanner/risk-classifier';
import { CrawlResult } from '../scanner/crawler';

export interface ScanReport {
  meta: ScanMeta;
  summary: ScanSummary;
  findings: ScanFinding[];
}

export interface ScanMeta {
  targetUrl: string;
  scannedAt: string;
  version: string;
  durationMs: number;
}

export interface ScanSummary {
  totalEndpointsTested: number;
  accessible: number;
  requiresAuth: number;
  notFound: number;
  unreachable: number;
  byCriticality: {
    critical: number;
    high: number;
    medium: number;
    low: number;
    info: number;
  };
}

const VERSION = '1.0.0';

export function buildReport(
  targetUrl: string,
  _crawl: CrawlResult,
  findings: ScanFinding[],
  durationMs: number,
): ScanReport {
  const summary: ScanSummary = {
    totalEndpointsTested: findings.length,
    accessible: findings.filter((f) => f.authResult.authStatus === 'unauthenticated_accessible')
      .length,
    requiresAuth: findings.filter((f) => f.authResult.authStatus === 'requires_auth').length,
    notFound: findings.filter((f) => f.authResult.authStatus === 'not_found').length,
    unreachable: findings.filter((f) => f.authResult.authStatus === 'unreachable').length,
    byCriticality: {
      critical: findings.filter((f) => f.risk.level === 'critical').length,
      high: findings.filter((f) => f.risk.level === 'high').length,
      medium: findings.filter((f) => f.risk.level === 'medium').length,
      low: findings.filter((f) => f.risk.level === 'low').length,
      info: findings.filter((f) => f.risk.level === 'info').length,
    },
  };

  return {
    meta: {
      targetUrl,
      scannedAt: new Date().toISOString(),
      version: VERSION,
      durationMs,
    },
    summary,
    findings,
  };
}
