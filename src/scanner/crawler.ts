import * as cheerio from 'cheerio';
import { httpGet, normalizeUrl, extractBaseUrl } from '../utils/http';
import { logger } from '../utils/logger';

export interface CrawlResult {
  baseUrl: string;
  discoveredUrls: string[];
  htmlLinks: string[];
  jsLinks: string[];
  rawHtml: string;
}

const JS_URL_PATTERN =
  /(?:["'`])(\/[a-zA-Z0-9/_\-%.?=&#]+)(?:["'`])/g;

const COMMON_JS_FILES = [
  '/main.js',
  '/app.js',
  '/bundle.js',
  '/index.js',
  '/static/js/main.chunk.js',
  '/assets/index.js',
];

export async function crawlUrl(targetUrl: string): Promise<CrawlResult> {
  logger.info(`Starting crawl of ${targetUrl}`);

  const baseUrl = extractBaseUrl(targetUrl);
  const response = await httpGet(targetUrl);

  if (response.status === 0) {
    logger.error(`Failed to reach ${targetUrl}`);
    return {
      baseUrl,
      discoveredUrls: [],
      htmlLinks: [],
      jsLinks: [],
      rawHtml: '',
    };
  }

  const rawHtml = response.body;
  const htmlLinks = extractHtmlLinks(rawHtml, baseUrl);
  let jsLinks: string[] = [];

  // Extract and fetch all JS files found in HTML
  const jsFileUrls = extractJsFileUrls(rawHtml, baseUrl);
  logger.debug(`Found ${jsFileUrls.length} JS files to scan`);

  // Also probe common JS bundle locations
  const probeUrls = [
    ...jsFileUrls,
    ...COMMON_JS_FILES.map((p) => normalizeUrl(baseUrl, p)),
  ].filter((v, i, a) => a.indexOf(v) === i);

  const jsPromises = probeUrls.map((jsUrl) => fetchJsLinks(jsUrl, baseUrl));
  const jsResults = await Promise.allSettled(jsPromises);

  for (const result of jsResults) {
    if (result.status === 'fulfilled') {
      jsLinks = jsLinks.concat(result.value);
    }
  }

  jsLinks = [...new Set(jsLinks)];

  const discoveredUrls = [...new Set([...htmlLinks, ...jsLinks])];

  logger.info(`Crawl complete. Discovered ${discoveredUrls.length} unique URLs`);

  return {
    baseUrl,
    discoveredUrls,
    htmlLinks,
    jsLinks,
    rawHtml,
  };
}

function extractHtmlLinks(html: string, baseUrl: string): string[] {
  const $ = cheerio.load(html);
  const links: string[] = [];

  $('a[href], link[href], form[action]').each((_i, el) => {
    const href = $(el).attr('href') ?? $(el).attr('action') ?? '';
    if (href && !href.startsWith('#') && !href.startsWith('mailto:')) {
      try {
        links.push(normalizeUrl(baseUrl, href));
      } catch {
        // skip malformed URLs
      }
    }
  });

  return [...new Set(links)];
}

function extractJsFileUrls(html: string, baseUrl: string): string[] {
  const $ = cheerio.load(html);
  const urls: string[] = [];

  $('script[src]').each((_i, el) => {
    const src = $(el).attr('src') ?? '';
    if (src) {
      try {
        urls.push(normalizeUrl(baseUrl, src));
      } catch {
        // skip
      }
    }
  });

  return urls;
}

async function fetchJsLinks(jsUrl: string, baseUrl: string): Promise<string[]> {
  const response = await httpGet(jsUrl);
  if (response.status <= 0 || !response.body) return [];

  const links: string[] = [];
  let match: RegExpExecArray | null;

  const re = new RegExp(JS_URL_PATTERN.source, 'g');
  while ((match = re.exec(response.body)) !== null) {
    const path = match[1];
    if (path && path.length > 1 && path.length < 200) {
      try {
        links.push(normalizeUrl(baseUrl, path));
      } catch {
        // skip
      }
    }
  }

  return [...new Set(links)];
}
