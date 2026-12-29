import type { Env } from '@/config/env.schema';

/** Typed reader of the validated environment. */
export class EnvService {
  constructor(private readonly env: Env) {}

  get<Key extends keyof Env>(key: Key): Env[Key] {
    return this.env[key];
  }
}
