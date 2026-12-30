import { z } from 'zod';

const flag = z.enum(['true', 'false']).transform((value) => value === 'true');

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(4125),
  WEB_ORIGIN: z.url().default('http://localhost:4132'),
  JWT_SECRET: z
    .string({ error: 'is required. Run `npm run env:init`.' })
    .min(32, 'must have at least 32 characters. Run `npm run env:init`.'),
  SESSION_TTL_SECONDS: z.coerce.number().int().positive().default(1800),
  COOKIE_SECURE: flag.default(true),
  /** Parent domain shared by the web app and the API in production, for example `.example.com`. */
  COOKIE_DOMAIN: z.string().min(1).optional(),
  SIMULATOR_ENABLED: flag.default(true),
  SIMULATOR_SEED: z.coerce.number().int().default(20270101),
  SIMULATOR_TICK_MS: z.coerce.number().int().positive().default(1000),
  ENABLE_TEST_CONTROLS: flag.default(false),
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  const problems = result.error.issues.map(({ path, message }) => `  ${path.join('.')} ${message}`);
  throw new Error(`Invalid environment:\n${problems.join('\n')}`);
}
