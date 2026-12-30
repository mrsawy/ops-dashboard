// Runs a shell script from a package.json script, also on Windows. npm and pnpm run those with cmd.exe, which
// cannot run a .sh file, and where `bash` is the one of WSL. Git for Windows brings the bash used here.
import { execFileSync, spawn } from 'node:child_process';
import { resolve } from 'node:path';

function findBash() {
  if (process.platform !== 'win32') return 'bash';
  // <Git>/mingw64/libexec/git-core -> <Git>
  const gitRoot = resolve(
    execFileSync('git', ['--exec-path'], { encoding: 'utf8' }).trim(),
    '../../..',
  );
  return resolve(gitRoot, 'bin/bash.exe');
}

// Ctrl+C reaches the script too. Wait for it to clean up instead of leaving first.
process.on('SIGINT', () => {});

spawn(findBash(), process.argv.slice(2), { stdio: 'inherit' })
  .on('error', (error) => {
    console.error(`Could not start bash: ${error.message}`);
    process.exit(1);
  })
  .on('exit', (code) => process.exit(code ?? 1));
