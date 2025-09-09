import { createClient } from '@supabase/supabase-js'
import type { Database } from './types'

const supabaseUrl = 'https://gtjeelrjqtznqqzlfwri.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd0amVlbHJqcXR6bnFxemxmd3JpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMDA3NzMsImV4cCI6MjA3Mjg3Njc3M30.M44VSd0rsrSVfCcdtmWL9ZiTQt7BeJkq3-XIiShe4hk'

export const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
})
