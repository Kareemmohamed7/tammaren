import { spawnSync } from 'node:child_process';
const r = spawnSync('node', ['--test', 'domain.test.mjs'], { stdio: 'inherit', cwd: new URL('.', import.meta.url).pathname });
process.exit(r.status);
