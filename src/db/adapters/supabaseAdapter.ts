import { createClient } from '@supabase/supabase-js';
import { env } from '@/config/env';
import type { DbClient } from '@/db/types';
import type { Database } from '@/integrations/supabase/types';

export const createSupabaseAdapter = (): DbClient => {
  return createClient<Database>(env.supabaseUrl, env.supabasePublishableKey, {
    auth: {
      storage: localStorage,
      persistSession: true,
      autoRefreshToken: true,
    }
  });
};