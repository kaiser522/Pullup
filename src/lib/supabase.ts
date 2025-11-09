import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// Basic client for client-side components and page components
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Alias for page components (Server Components)
export const createPageSupabaseClient = () => createClient(supabaseUrl, supabaseAnonKey)
