import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv: string[]) {
  const opts = {
    bucket: 'learnsmc-market-data',
    prefix: 'data/ndx100',
    dir: path.resolve('data-archive/ndx100'),
    dryRun: false,
  };
  for (const arg of argv) {
    if (arg.startsWith('--bucket=')) opts.bucket = arg.slice(9);
    else if (arg.startsWith('--prefix=')) opts.prefix = arg.slice(9).replace(/^\/+|\/+$/g, '');
    else if (arg.startsWith('--dir=')) opts.dir = path.resolve(arg.slice(6));
    else if (arg === '--dry-run') opts.dryRun = true;
  }
  return opts;
}

function walkJsonFiles(root: string, current = root): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const full = path.join(current, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkJsonFiles(root, full));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      out.push(full);
    }
  }
  return out;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.dir)) {
    throw new Error(`Archive directory not found: ${opts.dir}. Run build-ndx100-archive.ts first.`);
  }
  const files = walkJsonFiles(opts.dir).sort();
  console.log(`Found ${files.length} JSON files in ${opts.dir}`);

  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  for (const absPath of files) {
    const rel = path.relative(opts.dir, absPath).replace(/\\/g, '/');
    const objectPath = `${opts.bucket}/${opts.prefix}/${rel}`;
    const cacheControl =
      rel === 'manifest.json' ? 'public, max-age=300' : 'public, max-age=31536000, immutable';
    const args = [
      'wrangler',
      'r2',
      'object',
      'put',
      objectPath,
      '--file',
      absPath,
      '--content-type',
      'application/json; charset=utf-8',
      '--cache-control',
      cacheControl,
      '--remote',
    ];
    if (opts.dryRun) {
      console.log(`[dry-run] ${npxCmd} ${args.join(' ')}`);
      continue;
    }
    console.log(`Uploading ${objectPath}...`);
    const res = spawnSync(npxCmd, args, { stdio: 'inherit' });
    if (res.status !== 0) {
      throw new Error(`Failed uploading ${objectPath} (exit ${res.status})`);
    }
  }
  console.log('R2 upload complete.');
}

main();
