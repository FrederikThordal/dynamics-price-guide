import { createSupabaseAdapter } from '@/db/adapters/supabaseAdapter';
import type { DbClient } from '@/db/types';

let dbClient: DbClient | null = null;

const createAdapter = (): DbClient => {
  // Temporary adapter: swap this factory to move from Supabase to Azure Postgres.
  return createSupabaseAdapter();
};

export const getDb = (): DbClient => {
  if (!dbClient) {
    dbClient = createAdapter();
  }
  return dbClient;
};

export type { DbClient } from '@/db/types';