import fs from 'fs';
import path from 'path';
import { ScanReport } from './report-builder';
import { logger } from '../utils/logger';

export interface JsonReporterOptions {
  outputPath?: string;
  pretty?: boolean;
}

export function generateJsonReport(
  report: ScanReport,
  options: JsonReporterOptions = {},
): string {
  const { pretty = true } = options;
  const json = pretty ? JSON.stringify(report, null, 2) : JSON.stringify(report);

  if (options.outputPath) {
    const resolved = path.resolve(options.outputPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, json, 'utf-8');
    logger.info(`JSON report saved to ${resolved}`);
  }

  return json;
}
