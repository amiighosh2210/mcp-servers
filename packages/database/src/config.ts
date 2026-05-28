import { z } from 'zod';
import { validateEnv } from '@mcp-servers/core';

const envSchema = z.object({
  DB_TYPE: z.enum(['postgres', 'mysql', 'mongodb', 'sqlite']).default('postgres'),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.string().transform(Number).default('5432'),
  DB_NAME: z.string(),
  DB_USER: z.string(),
  DB_PASSWORD: z.string(),
  DB_SSL: z.string().transform((val) => val === 'true').default('false'),
  DB_MAX_CONNECTIONS: z.string().transform(Number).default('10'),
  DB_IDLE_TIMEOUT: z.string().transform(Number).default('30000'),
  DB_CONNECTION_TIMEOUT: z.string().transform(Number).default('5000'),
  DB_QUERY_TIMEOUT: z.string().transform(Number).default('30000'),
  DB_READ_ONLY: z.string().transform((val) => val === 'true').default('false'),
});

export type DatabaseConfig = z.infer<typeof envSchema>;

export function loadDatabaseConfig(): DatabaseConfig {
  return validateEnv(envSchema);
}
