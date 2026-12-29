// Creates each app's .env from its .env.example, with a random JWT secret. Never changes a file that exists.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

for (const app of ['api', 'web']) {
  const target = fileURLToPath(new URL(`../apps/${app}/.env`, import.meta.url));
  if (existsSync(target)) {
    console.log(`apps/${app}/.env is already there.`);
    continue;
  }
  const example = readFileSync(`${target}.example`, 'utf8');
  const secret = randomBytes(48).toString('base64url');
  writeFileSync(target, example.replace(/^JWT_SECRET=$/m, `JWT_SECRET=${secret}`), { mode: 0o600 });
  console.log(`Created apps/${app}/.env`);
}
