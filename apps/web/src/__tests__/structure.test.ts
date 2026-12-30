import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// The rules of docs/folder-structure.md that ESLint cannot see.
const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = readdirSync(SRC, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
  // With "/" on every system, as the rules below expect.
  .map((entry) => relative(SRC, join(entry.parentPath, entry.name)).replaceAll('\\', '/'));
const code = files.filter((file) => /\.tsx?$/.test(file));
const read = (file: string) => readFileSync(join(SRC, file), 'utf8');
const importsOf = (file: string) =>
  [...read(file).matchAll(/(?:from|import)\s*\(?\s*'([^']+)'/g)].map(([, path = '']) => path);

const AREAS = ['operations', 'common'];
const FEATURE_ENTRIES = [
  'views',
  'components',
  'hooks',
  'api',
  'types',
  'utils',
  '__tests__',
  '__mocks__',
  'keys.ts',
  'index.ts',
];
const SUFFIXES: [RegExp, RegExp][] = [
  [/^features\/\w+\/[\w-]+\/hooks\//, /^use-[\w-]+\.hook\.ts$/],
  [/^features\/\w+\/[\w-]+\/api\//, /\.action\.ts$/],
  [/^features\/.+\/__sections\//, /\.section\.tsx$/],
  [/^features\/.+\/__mocks__\//, /\.mock\.ts$/],
];
const isTest = (file: string) => /\.test\.tsx?$/.test(file);
const featureOf = (path: string) => /^(?:@\/)?features\/([\w-]+\/[\w-]+)/.exec(path)?.[1];

describe('folder structure', () => {
  it('has only the known top-level entries', () => {
    const known = ['app', 'features', 'shared', '__tests__'];
    const roots = ['proxy.ts'];
    const entries = new Set(files.map((file) => file.split('/')[0]));
    expect([...entries].filter((entry) => ![...known, ...roots].includes(entry!))).toEqual([]);
  });

  it('groups features by area, each with the same folders', () => {
    const wrong = files
      .filter((file) => file.startsWith('features/'))
      .filter((file) => {
        const [, area = '', feature = '', entry = ''] = file.split('/');
        return !AREAS.includes(area) || !feature || !FEATURE_ENTRIES.includes(entry);
      });
    expect(wrong).toEqual([]);
  });

  it('keeps tests in __tests__ and out of the routes', () => {
    const outside = files.filter(
      (file) => isTest(file) && (!file.includes('__tests__/') || file.startsWith('app/')),
    );
    expect(outside).toEqual([]);
  });

  it('uses kebab-case names with the suffix of the folder', () => {
    const wrong = code
      .filter((file) => !file.startsWith('app/') && !isTest(file))
      .filter((file) => {
        const name = basename(file);
        const rule = SUFFIXES.find(([folder]) => folder.test(file));
        return !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.tsx?$/.test(name) || (rule && !rule[1].test(name));
      });
    expect(wrong).toEqual([]);
  });

  it('never repeats a file name', () => {
    const repeatable = ['index.ts', 'keys.ts'];
    const names = code
      .filter((file) => !file.startsWith('app/'))
      .map((file) => basename(file))
      .filter((name) => !repeatable.includes(name));
    expect(names.filter((name, index) => names.indexOf(name) !== index)).toEqual([]);
  });

  it('exports no action or mapper from a feature', () => {
    const leaks = code
      .filter((file) => /^features\/\w+\/[\w-]+\/index\.ts$/.test(file))
      .filter((file) => /\.\/(api|__mocks__)\//.test(read(file)));
    expect(leaks).toEqual([]);
  });

  it('has no import cycle between features, and nothing imports auth', () => {
    const graph = new Map<string, Set<string>>();
    for (const file of code.filter((path) => !path.includes('__tests__/'))) {
      const from = featureOf(file);
      if (!from) continue;
      const targets = importsOf(file)
        .map(featureOf)
        .filter((to): to is string => to !== undefined && to !== from);
      expect(targets, file).not.toContain('common/auth');
      graph.set(from, new Set([...(graph.get(from) ?? []), ...targets]));
    }
    const visit = (feature: string, path: string[]): void => {
      expect(path, `cycle: ${[...path, feature].join(' → ')}`).not.toContain(feature);
      for (const next of graph.get(feature) ?? []) visit(next, [...path, feature]);
    };
    for (const feature of graph.keys()) visit(feature, []);
  });

  it('holds hex colours only in shared/theme', () => {
    const wrong = code
      .filter((file) => !file.startsWith('shared/theme/') && !isTest(file))
      .filter((file) => /['"`[]#[0-9a-f]{3,8}\b/i.test(read(file)));
    expect(wrong).toEqual([]);
  });
});
