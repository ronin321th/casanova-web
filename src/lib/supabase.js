import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://ztpztqpaesliaajhhrxz.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_GClkoxoRnuK8XduXDrSd4Q_T5g8P3hK'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
