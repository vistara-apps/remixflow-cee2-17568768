import { createClient } from '@supabase/supabase-js';
import type { Tables } from './db-types';

/**
 * Supabase client with proper typing
 * Used for all database operations in the application
 */
export const supabase = createClient<Tables>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  }
);
