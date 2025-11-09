import { createClient } from '@supabase/supabase-js'

// Use service role key for admin operations (bypasses RLS)
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!, // Add this to .env
  {
    auth: {
      autoRefreshToken: false,
      persistSession: true
    }
  }
)