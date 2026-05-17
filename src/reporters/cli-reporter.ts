import chalk from 'chalk';
import { table } from 'table';
import { ScanReport } from './report-builder';
import { RiskLevel } from '../scanner/risk-classifier';

const RISK_COLORS: Record<RiskLevel, (s: string) => string> = {
  critical: chalk.bgRed.white.bold,
  high: chalk.red.bold,
  medium: chalk.yellow.bold,
  low: chalk.blue,
  info: chalk.gray,
};

const RISK_ICONS: Record<RiskLevel, string> = {
  critical: '🔴',
  high: '🟠',
  medium: '🟡',
  low: '🔵',
  info: '⚪',
};

export function printCliReport(report: ScanReport): void {
  printHeader(report);
  printSummaryBox(report);
  printFindingsTable(report);
  printFooter(report);
}

function printHeader(report: ScanReport): void {
  console.log('\n' + chalk.bold.cyan('╔═══════════════════════════════════════════════════╗'));
  console.log(
    chalk.bold.cyan('║') +
      chalk.bold.white('       🛡️  OpenAPI Guardian — Scan Report       ') +
      chalk.bold.cyan('║'),
  );
  console.log(chalk.bold.cyan('╚═══════════════════════════════════════════════════╝'));
  console.log(chalk.gray(`  Target  : ${chalk.white(report.meta.targetUrl)}`));
  console.log(chalk.gray(`  Scanned : ${chalk.white(report.meta.scannedAt)}`));
  console.log(chalk.gray(`  Version : ${chalk.white(report.meta.version)}`));
  console.log(chalk.gray(`  Duration: ${chalk.white(report.meta.durationMs + 'ms')}`));
  console.log('');
}

function printSummaryBox(report: ScanReport): void {
  const { summary } = report;
  console.log(chalk.bold.white('─── Summary ────────────────────────────────────────'));
  console.log(`  Total Tested  : ${chalk.white(summary.totalEndpointsTested)}`);
  console.log(`  Accessible    : ${chalk.red.bold(summary.accessible)}`);
  console.log(`  Requires Auth : ${chalk.green(summary.requiresAuth)}`);
  console.log(`  Not Found     : ${chalk.gray(summary.notFound)}`);
  console.log(`  Unreachable   : ${chalk.gray(summary.unreachable)}`);
  console.log('');
  console.log(chalk.bold.white('─── Risk Distribution ──────────────────────────────'));
  console.log(
    `  ${RISK_ICONS.critical} Critical : ${RISK_COLORS.critical(String(summary.byCriticality.critical))}`,
  );
  console.log(
    `  ${RISK_ICONS.high} High     : ${RISK_COLORS.high(String(summary.byCriticality.high))}`,
  );
  console.log(
    `  ${RISK_ICONS.medium} Medium   : ${RISK_COLORS.medium(String(summary.byCriticality.medium))}`,
  );
  console.log(
    `  ${RISK_ICONS.low} Low      : ${RISK_COLORS.low(String(summary.byCriticality.low))}`,
  );
  console.log(
    `  ${RISK_ICONS.info} Info     : ${RISK_COLORS.info(String(summary.byCriticality.info))}`,
  );
  console.log('');
}

function printFindingsTable(report: ScanReport): void {
  // Only show findings that are accessible or high risk
  const relevantFindings = report.findings.filter(
    (f) =>
      f.authResult.authStatus === 'unauthenticated_accessible' ||
      f.risk.level === 'critical' ||
      f.risk.level === 'high',
  );

  if (relevantFindings.length === 0) {
    console.log(chalk.green('  ✅ No unauthenticated or high-risk endpoints detected.\n'));
    return;
  }

  console.log(chalk.bold.white('─── Findings ───────────────────────────────────────'));

  const headers = [
    chalk.bold('Risk'),
    chalk.bold('Status'),
    chalk.bold('Category'),
    chalk.bold('URL'),
    chalk.bold('Reason'),
  ];

  const rows: string[][] = relevantFindings.map((f) => {
    const level = f.risk.level;
    const colorFn = RISK_COLORS[level];
    return [
      colorFn(`${RISK_ICONS[level]} ${level.toUpperCase()}`),
      String(f.authResult.status),
      f.authResult.endpoint.category,
      truncate(f.authResult.endpoint.url, 50),
      truncate(f.risk.reasons[0] ?? '', 60),
    ];
  });

  const tableOutput = table([headers, ...rows], {
    border: {
      topBody: '─',
      topJoin: '┬',
      topLeft: '┌',
      topRight: '┐',
      bottomBody: '─',
      bottomJoin: '┴',
      bottomLeft: '└',
      bottomRight: '┘',
      bodyLeft: '│',
      bodyRight: '│',
      bodyJoin: '│',
      joinBody: '─',
      joinLeft: '├',
      joinRight: '┤',
      joinJoin: '┼',
    },
  });

  console.log(tableOutput);
}

function printFooter(report: ScanReport): void {
  const hasCritical = report.summary.byCriticality.critical > 0;
  const hasHigh = report.summary.byCriticality.high > 0;

  if (hasCritical) {
    console.log(
      chalk.bgRed.white.bold('  ⚠  CRITICAL vulnerabilities found. Immediate action required!  '),
    );
  } else if (hasHigh) {
    console.log(
      chalk.red.bold('  ⚠  High severity issues detected. Review and remediate promptly.'),
    );
  } else if (report.summary.accessible > 0) {
    console.log(
      chalk.yellow('  ⚠  Some endpoints accessible without authentication. Review findings.'),
    );
  } else {
    console.log(chalk.green('  ✅  Scan complete. No critical or high severity issues found.'));
  }

  console.log('');
  console.log(chalk.gray(`  Full report available as JSON. Run with --output flag to save.\n`));
}

function truncate(str: string, maxLen: number): string {
  return str.length > maxLen ? str.slice(0, maxLen - 3) + '...' : str;
}
