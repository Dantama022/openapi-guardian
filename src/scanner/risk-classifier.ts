import { AuthCheckResult } from './auth-checker';
import { EndpointCategory } from './endpoint-detector';

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';

export interface RiskScore {
  level: RiskLevel;
  score: number; // 0-100
  reasons: string[];
}

export interface ScanFinding {
  authResult: AuthCheckResult;
  risk: RiskScore;
}

const CATEGORY_BASE_SCORES: Record<EndpointCategory, number> = {
  admin: 80,
  internal: 70,
  graphql: 60,
  api: 50,
  auth: 40,
  documentation: 35,
  health: 20,
  other: 10,
};

export function classifyRisk(authResult: AuthCheckResult): RiskScore {
  const { authStatus, endpoint, hasWwwAuthenticate, hasContentSecurityPolicy, status } =
    authResult;
  const reasons: string[] = [];
  let score = CATEGORY_BASE_SCORES[endpoint.category] ?? 10;

  // Unauthenticated access to sensitive endpoints dramatically increases risk
  if (authStatus === 'unauthenticated_accessible') {
    score += 30;
    reasons.push(`Endpoint returned HTTP 200 without any authentication headers`);
  }

  if (authStatus === 'requires_auth') {
    score -= 20;
    reasons.push(`Endpoint correctly enforces authentication (HTTP ${status})`);
  }

  if (authStatus === 'unreachable') {
    score = 0;
    reasons.push(`Endpoint is unreachable — possibly offline or firewall-blocked`);
  }

  if (authStatus === 'not_found') {
    score = Math.min(score, 5);
    reasons.push(`Endpoint returned 404/410 — not present on this host`);
  }

  // Missing security headers on accessible endpoints
  if (authStatus === 'unauthenticated_accessible' && !hasContentSecurityPolicy) {
    score += 10;
    reasons.push(`Missing Content-Security-Policy header`);
  }

  if (authStatus === 'unauthenticated_accessible' && !hasWwwAuthenticate) {
    score += 5;
    reasons.push(`No WWW-Authenticate header present`);
  }

  // High-value target categories
  if (endpoint.category === 'admin' && authStatus === 'unauthenticated_accessible') {
    score += 20;
    reasons.push(`Admin interface exposed without authentication — critical severity`);
  }

  if (endpoint.category === 'documentation' && authStatus === 'unauthenticated_accessible') {
    score += 15;
    reasons.push(`API documentation exposed publicly — reveals API surface`);
  }

  if (endpoint.category === 'graphql' && authStatus === 'unauthenticated_accessible') {
    score += 15;
    reasons.push(`GraphQL endpoint accessible — introspection may leak schema`);
  }

  if (endpoint.category === 'internal' && authStatus === 'unauthenticated_accessible') {
    score += 20;
    reasons.push(`Internal endpoint exposed publicly`);
  }

  score = Math.min(100, Math.max(0, score));

  if (reasons.length === 0) {
    reasons.push(`Endpoint category: ${endpoint.category}, status: ${status}`);
  }

  return {
    level: scoreToLevel(score),
    score,
    reasons,
  };
}

export function classifyAll(authResults: AuthCheckResult[]): ScanFinding[] {
  return authResults.map((result) => ({
    authResult: result,
    risk: classifyRisk(result),
  }));
}

function scoreToLevel(score: number): RiskLevel {
  if (score >= 85) return 'critical';
  if (score >= 65) return 'high';
  if (score >= 40) return 'medium';
  if (score >= 15) return 'low';
  return 'info';
}
