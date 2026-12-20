import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { access, mkdir, readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const host = '127.0.0.1';
const blog = 'http://127.0.0.1:4184';
const remark = 'http://127.0.0.1:4284';
const directory = fileURLToPath(new URL('../artifacts/remark42/', import.meta.url));

export function loginOptions(file) {
  if (file === undefined) return { AUTH_DEV: 'true', AUTH_ANON: 'true' };
  const options = parseEnv(file);
  const keys = Object.keys(options);
  if (!keys.length || keys.some(key => !/^AUTH_(GITHUB|GOOGLE|YANDEX|DISCORD|MICROSOFT|FACEBOOK|PATREON|TWITTER)_(CID|CSEC)$/.test(key))) {
    throw new Error('Expected OAuth client pairs only in artifacts/remark42/oauth.env');
  }
  for (const key of keys) {
    const prefix = key.slice(0, key.lastIndexOf('_'));
    if (!options[prefix + '_CID']?.trim() || !options[prefix + '_CSEC']?.trim()) {
      throw new Error(`Both ${prefix}_CID and ${prefix}_CSEC are required`);
    }
  }
  return options;
}

async function checkPort(port) {
  const probe = createServer();
  await new Promise((resolve, reject) => {
    probe.once('error', () => reject(new Error(`Local port ${port} is unavailable`)));
    probe.listen(port, host, () => probe.close(resolve));
  });
}

export async function startRemark42(social) {
  const os = process.platform === 'win32' ? 'windows' : process.platform;
  const arch = process.arch === 'x64' ? 'amd64' : process.arch;
  const binary = path.join(directory, `remark42.${os}-${arch}${os === 'windows' ? '.exe' : ''}`);
  await access(binary);
  const auth = loginOptions(social ? await readFile(path.join(directory, 'oauth.env'), 'utf8') : undefined);
  // Remark42's built-in test identity provider uses its own fixed port.
  for (const port of social ? [4184, 4284] : [4184, 4284, 8084]) await checkPort(port);
  const cwd = path.join(directory, social ? 'social' : 'dev');
  await mkdir(cwd, { recursive: true });
  // Keep OAuth credentials out of the site build and avoid inheriting unrelated server settings.
  const child = spawn(binary, ['server'], {
    cwd, windowsHide: true, stdio: 'ignore',
    env: {
      SystemRoot: process.env.SystemRoot, TEMP: process.env.TEMP, TMP: process.env.TMP,
      REMARK_ADDRESS: host, REMARK_PORT: '4284', REMARK_URL: remark,
      SITE: 'blog', ALLOWED_HOSTS: blog, SECRET: randomBytes(32).toString('hex'), ...auth,
    },
  });
  process.once('exit', () => child.kill());
  child.once('exit', () => {
    console.error('Local Remark42 stopped. Check the binary, ports and configuration.');
    process.exit(1);
  });
  Object.assign(process.env, { PORT: '4184', SITE_ORIGIN: blog, REMARK42_URL: remark, REMARK42_SITE: 'blog' });
  console.log(social ? 'Local Remark42 with social sign-in' : 'Local Remark42 with test accounts only');
}
