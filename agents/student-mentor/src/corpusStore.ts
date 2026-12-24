import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { atomicWriteJson } from './checkpoint.ts';
import type { CorpusSection, VisitedCorpusEntry, VisitedCorpusFile } from './types.ts';

export function normalizeCorpusText(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/\u00a0/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function computeSha256(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

export function normalizeRoutePath(routeOrUrl: string): string {
  let pathname = routeOrUrl.trim();
  if (!pathname) return '/';
  try {
    if (/^https?:\/\//i.test(pathname)) {
      pathname = new URL(pathname).pathname;
    }
  } catch {
    // Keep raw path if URL parsing fails
  }
  pathname = pathname.split('#')[0].split('?')[0].trim();
  if (!pathname.startsWith('/')) {
    pathname = `/${pathname}`;
  }
  if (!pathname.endsWith('/')) {
    pathname = `${pathname}/`;
  }
  return pathname.replace(/\/{2,}/g, '/');
}

export class CorpusStore {
  private data: VisitedCorpusFile;

  constructor(initial?: VisitedCorpusFile) {
    this.data = initial ?? {
      schemaVersion: 1,
      runId: 'in-memory',
      updatedAt: new Date().toISOString(),
      routes: {},
    };
  }

  static async load(filePath: string, runId: string): Promise<CorpusStore> {
    try {
      const raw = await fs.readFile(filePath, 'utf8');
      const parsed = JSON.parse(raw) as VisitedCorpusFile;
      if (parsed && parsed.schemaVersion === 1 && parsed.routes && typeof parsed.routes === 'object') {
        return new CorpusStore(parsed);
      }
    } catch (err) {
      if ((err as NodeJS.ErrnoException)?.code !== 'ENOENT') {
        throw err;
      }
    }
    return new CorpusStore({
      schemaVersion: 1,
      runId,
      updatedAt: new Date().toISOString(),
      routes: {},
    });
  }

  recordVisit(params: {
    route: string;
    url: string;
    rawText: string;
    headings: string[];
    sections: CorpusSection[];
  }): VisitedCorpusEntry {
    const normalizedRoute = normalizeRoutePath(params.route);
    const normalizedText = normalizeCorpusText(params.rawText);
    const contentHash = computeSha256(normalizedText);
    const visitedAt = new Date().toISOString();

    const entry: VisitedCorpusEntry = {
      route: normalizedRoute,
      url: params.url,
      visitedAt,
      contentHash,
      normalizedText,
      headings: params.headings.map((h) => normalizeCorpusText(h)).filter(Boolean),
      sections: params.sections.map((s) => ({
        heading: normalizeCorpusText(s.heading),
        text: normalizeCorpusText(s.text),
      })),
    };

    this.data.routes[normalizedRoute] = entry;
    this.data.updatedAt = visitedAt;
    return entry;
  }

  hasVisited(routeOrUrl: string): boolean {
    return Boolean(this.getEntry(routeOrUrl));
  }

  getEntry(routeOrUrl: string): VisitedCorpusEntry | undefined {
    const key = normalizeRoutePath(routeOrUrl);
    return this.data.routes[key];
  }

  getVisitedRoutes(): string[] {
    return Object.keys(this.data.routes);
  }

  hasContentChanged(routeOrUrl: string, previousHash?: string): boolean {
    if (!previousHash) return true;
    const entry = this.getEntry(routeOrUrl);
    if (!entry) return true;
    return entry.contentHash !== previousHash;
  }

  toJSON(): VisitedCorpusFile {
    return this.data;
  }

  async save(filePath: string): Promise<void> {
    this.data.updatedAt = new Date().toISOString();
    await atomicWriteJson(filePath, this.data);
  }
}
