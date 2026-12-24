import fs from 'node:fs/promises';
import path from 'node:path';
import type { AgentConfig, MasterySnapshot, RunCheckpoint } from './types.ts';

/**
 * Atomically writes JSON to disk via a temporary sibling file followed by rename,
 * preventing partial/corrupt checkpoint files on mid-run crashes.
 */
export async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  const payload = `${JSON.stringify(data, null, 2)}\n`;
  try {
    await fs.writeFile(tmpPath, payload, 'utf8');
    await fs.rename(tmpPath, filePath);
  } catch (err) {
    await fs.rm(tmpPath, { force: true }).catch(() => undefined);
    throw err;
  }
}

export function createInitialCheckpoint(config: AgentConfig): RunCheckpoint {
  const now = new Date().toISOString();
  return {
    runId: config.runId,
    targetUrl: config.targetUrl,
    mode: config.mode,
    locale: config.locale,
    startedAt: now,
    updatedAt: now,
    storageStatePath: config.storageStatePath,
    completedRoutes: [],
    failedRoutes: [],
    masterySnapshots: [],
  };
}

export async function loadCheckpoint(checkpointPath: string): Promise<RunCheckpoint | null> {
  try {
    const raw = await fs.readFile(checkpointPath, 'utf8');
    return JSON.parse(raw) as RunCheckpoint;
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === 'ENOENT') {
      return null;
    }
    throw err;
  }
}

export async function saveCheckpoint(
  checkpointPath: string,
  checkpoint: RunCheckpoint,
): Promise<void> {
  checkpoint.updatedAt = new Date().toISOString();
  await atomicWriteJson(checkpointPath, checkpoint);
}

export async function recordCompletedRoute(
  checkpointPath: string,
  checkpoint: RunCheckpoint,
  route: string,
): Promise<void> {
  if (!checkpoint.completedRoutes.includes(route)) {
    checkpoint.completedRoutes.push(route);
  }
  checkpoint.failedRoutes = checkpoint.failedRoutes.filter((r) => r !== route);
  await saveCheckpoint(checkpointPath, checkpoint);
}

export async function recordFailedRoute(
  checkpointPath: string,
  checkpoint: RunCheckpoint,
  route: string,
): Promise<void> {
  if (!checkpoint.failedRoutes.includes(route)) {
    checkpoint.failedRoutes.push(route);
  }
  await saveCheckpoint(checkpointPath, checkpoint);
}

export async function recordMasterySnapshot(
  checkpointPath: string,
  checkpoint: RunCheckpoint,
  snapshot: Omit<MasterySnapshot, 'timestamp'>,
): Promise<void> {
  checkpoint.masterySnapshots.push({
    ...snapshot,
    timestamp: new Date().toISOString(),
  });
  await saveCheckpoint(checkpointPath, checkpoint);
}
