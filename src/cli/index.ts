#!/usr/bin/env node

import { Command } from 'commander';
import ora from 'ora';
import { crawlUrl } from '../scanner/crawler';
import {
  detectEndpointsFromUrls,
  buildProbeEndpoints,
  deduplicateEndpoints,
} from '../scanner/endpoint-detector';
import { checkEndpointsAuth } from '../scanner/auth-checker';
import { classifyAll } from '../scanner/risk-classifier';
import { buildReport } from '../reporters/report-builder';
import { printCliReport } from '../reporters/cli-reporter';
import { generateJsonReport } from '../reporters/json-reporter';
import { logger } from '../utils/logger';

const program = new Command();

program
  .name('openapi-guardian')
  .description('🛡️  OpenAPI Guardian — Security scanner for API endpoints')
  .version('1.0.0');

program
  .command('scan <url>')
  .description('Scan a target URL for exposed, unauthenticated API endpoints')
  .option('-o, --output <path>', 'Save JSON report to file')
  .option('-j, --json', 'Output raw JSON to stdout instead of CLI report')
  .option('-v, --verbose', 'Enable verbose logging')
  .option('-c, --concurrency <number>', 'Number of parallel requests', '5')
  .option('--no-probes', 'Disable common endpoint path probing')
  .action(async (url: string, options: ScanOptions) => {
    if (options.verbose) {
      logger.setLevel('debug');
    }

    const spinner = ora({
      text: `Connecting to ${url}...`,
      color: 'cyan',
    }).start();

    const startTime = Date.now();

    try {
      // Phase 1: Crawl
      spinner.text = 'Crawling target URL...';
      const crawlResult = await crawlUrl(url);

      if (crawlResult.discoveredUrls.length === 0 && !options.probes) {
        spinner.warn('No URLs discovered and probes are disabled. Scan may have limited coverage.');
      }

      // Phase 2: Detect endpoints
      spinner.text = 'Detecting API endpoints...';
      const fromCrawl = detectEndpointsFromUrls(crawlResult.discoveredUrls, crawlResult.baseUrl);

      let allEndpoints = fromCrawl;
      if (options.probes !== false) {
        const probeEndpoints = buildProbeEndpoints(crawlResult.baseUrl);
        allEndpoints = deduplicateEndpoints([...fromCrawl, ...probeEndpoints]);
      }

      spinner.text = `Testing ${allEndpoints.length} endpoints for authentication...`;

      // Phase 3: Auth check
      const concurrency = parseInt(options.concurrency, 10);
      const authResults = await checkEndpointsAuth(allEndpoints, concurrency);

      // Phase 4: Risk classification
      spinner.text = 'Classifying risk levels...';
      const findings = classifyAll(authResults);

      // Phase 5: Build report
      const durationMs = Date.now() - startTime;
      const report = buildReport(url, crawlResult, findings, durationMs);

      spinner.succeed(`Scan complete in ${durationMs}ms — ${findings.length} endpoints tested`);

      if (options.json) {
        console.log(generateJsonReport(report, { pretty: true }));
      } else {
        printCliReport(report);

        if (options.output) {
          generateJsonReport(report, { outputPath: options.output });
        }
      }

      // Exit with non-zero if critical/high findings
      const hasCritical = report.summary.byCriticality.critical > 0;
      const hasHigh = report.summary.byCriticality.high > 0;
      if (hasCritical || hasHigh) {
        process.exit(1);
      }
    } catch (err: unknown) {
      spinner.fail('Scan failed');
      const message = err instanceof Error ? err.message : String(err);
      logger.error(`Fatal error: ${message}`);
      process.exit(2);
    }
  });

interface ScanOptions {
  output?: string;
  json?: boolean;
  verbose?: boolean;
  concurrency: string;
  probes: boolean;
}

program.parse(process.argv);
