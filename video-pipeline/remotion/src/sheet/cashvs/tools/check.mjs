// Builds tools/check.ts for node (with a stand-in for the video runtime, so no browser is needed) and runs it.
// Use it through tools/check.sh.
import {build} from 'esbuild';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const shim = join(here, 'shim.tsx');
const dir = mkdtempSync(join(tmpdir(), 'cashvs-check-'));
const out = join(dir, 'check.cjs');
try {
  await build({
    entryPoints: [join(here, 'check.ts')],
    bundle: true,
    platform: 'node',
    format: 'cjs',
    outfile: out,
    logLevel: 'warning',
    loader: {'.json': 'json'},
    jsx: 'automatic',
    define: {'process.env.NODE_ENV': '"production"'},
    plugins: [
      {
        name: 'no-runtime',
        setup(b) {
          // the video runtime and the font loader are replaced by tools/shim.tsx
          b.onResolve({filter: /^remotion$/}, () => ({path: shim}));
          b.onResolve({filter: /(^|\/)fonts$/}, (a) => (a.importer.includes('cashvs') ? {path: shim} : null));
        },
      },
    ],
    absWorkingDir: resolve(here, '../../../..'),
  });
  const r = spawnSync(process.execPath, [out, ...process.argv.slice(2)], {stdio: 'inherit', cwd: here});
  process.exitCode = r.status ?? 1;
} finally {
  rmSync(dir, {recursive: true, force: true});
}
