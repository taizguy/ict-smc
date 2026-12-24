import fs from 'node:fs/promises';
import path from 'node:path';
import { atomicWriteJson } from './checkpoint.ts';
import { computeSha256, normalizeRoutePath } from './corpusStore.ts';
import type { AgentConfig, BrainIndex, BrainShard } from './types.ts';

export function resolvePublicBrainDir(agentRoot: string): string {
  return path.resolve(agentRoot, '../..', 'public', 'data', 'mentor-brain');
}

export async function loadExistingShardHashes(brainDir: string): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  try {
    const raw = await fs.readFile(path.join(brainDir, 'index.json'), 'utf8');
    const parsed = JSON.parse(raw) as Partial<BrainIndex>;
    if (Array.isArray(parsed.shards)) {
      for (const s of parsed.shards) {
        if (s && typeof s.route === 'string' && typeof s.contentHash === 'string') {
          map.set(normalizeRoutePath(s.route), s.contentHash);
        }
      }
    }
  } catch {
    // Missing or unreadable index.json means no cached hashes
  }
  return map;
}

export async function assertNoSrcImportsBrain(repoRoot: string): Promise<void> {
  const srcDir = path.join(repoRoot, 'src');
  async function walk(dir: string): Promise<void> {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (/\.(ts|tsx|js|jsx|mjs)$/i.test(entry.name)) {
        const content = await fs.readFile(fullPath, 'utf8');
        if (/(?:from\s+['"][^'"]*mentor-brain|import\s*\([^)]*mentor-brain)/i.test(content)) {
          throw new Error(
            `Safety violation: ${fullPath} statically or dynamically imports mentor-brain under src/.`,
          );
        }
      }
    }
  }
  await walk(srcDir);
}

export function assertNoRawCorpusLeak(shard: BrainShard): void {
  const record = shard as unknown as Record<string, unknown>;
  if ('rawTextForVerification' in record || 'normalizedText' in record || 'rawText' in record) {
    throw new Error(
      `Safety violation: shard "${shard.id}" contains raw corpus text fields forbidden in public/data/mentor-brain/.`,
    );
  }
}

function buildKeywords(shard: BrainShard): string[] {
  const tokens = new Set<string>();
  const addFrom = (text: string) => {
    for (const word of text.toLowerCase().split(/[^\p{L}\p{N}-]+/u)) {
      const clean = word.trim();
      if (clean.length >= 3) tokens.add(clean);
    }
  };
  addFrom(shard.title);
  shard.headings.forEach(addFrom);
  shard.concepts.forEach((c) => addFrom(c.term));
  return Array.from(tokens).slice(0, 24);
}

function shardFileSlug(shard: BrainShard): string {
  const parts = shard.route.split('/').filter(Boolean);
  if (shard.kind === 'chapter') {
    return parts[parts.length - 1] || shard.id;
  }
  return parts.join('-') || shard.id;
}

export async function compileMentorBrain(params: {
  shards: BrainShard[];
  config: AgentConfig;
  totalChapters: number;
  masteredChapters: number;
  outputDir?: string;
}): Promise<{ index: BrainIndex; outputDir: string; writtenFiles: string[] }> {
  const { shards, config, totalChapters, masteredChapters } = params;
  const repoRoot = path.resolve(config.agentRoot, '../..');
  const outputDir = params.outputDir ?? resolvePublicBrainDir(config.agentRoot);

  await assertNoSrcImportsBrain(repoRoot);

  const deduped = new Map<string, BrainShard>();
  for (const shard of shards) {
    assertNoRawCorpusLeak(shard);
    deduped.set(normalizeRoutePath(shard.route), shard);
  }

  const sortedShards = Array.from(deduped.values()).sort((a, b) =>
    a.route.localeCompare(b.route),
  );

  const writtenFiles: string[] = [];
  const indexEntries: BrainIndex['shards'] = [];

  for (const shard of sortedShards) {
    const folder = shard.kind === 'chapter' ? 'chapters' : 'reference';
    const fileSlug = shardFileSlug(shard);
    const relFile = `${folder}/${fileSlug}.json`;
    const absFile = path.join(outputDir, relFile);

    await atomicWriteJson(absFile, shard);
    writtenFiles.push(absFile);

    indexEntries.push({
      id: shard.id,
      kind: shard.kind,
      locale: shard.locale,
      route: shard.route,
      title: shard.title,
      file: relFile,
      contentHash: shard.contentHash,
      keywords: buildKeywords(shard),
      visualCount: shard.visuals.length,
    });
  }

  const brainHash = computeSha256(
    sortedShards.map((s) => `${s.id}:${s.contentHash}`).join('\n'),
  );

  const index: BrainIndex = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    brainHash,
    targetUrl: config.targetUrl,
    totalChapters,
    masteredChapters,
    shards: indexEntries,
  };

  const indexPath = path.join(outputDir, 'index.json');
  await atomicWriteJson(indexPath, index);
  writtenFiles.push(indexPath);

  return { index, outputDir, writtenFiles };
}
