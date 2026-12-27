const { copyFileSync, existsSync, rmSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'dist');

rmSync(output, { recursive: true, force: true });
execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });
for (const file of ['package.json', 'package-lock.json']) {
  copyFileSync(path.join(root, file), path.join(output, file));
}
// Preserve the environment file used by the previous AppSail deployment, when present.
const envFile = path.join(root, '.env');
if (existsSync(envFile)) copyFileSync(envFile, path.join(output, '.env'));
execFileSync('npm', ['ci', '--omit=dev', '--no-audit', '--no-fund'], { cwd: output, stdio: 'inherit' });
