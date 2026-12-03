import { createClient } from '@supabase/supabase-js'

// Reemplaza esto con los datos de Settings > API en tu panel de Supabase
const supabaseUrl = 'https://uhcxytbswabanzspvkqe.supabase.co'
const supabaseAnonKey = 'sb_publishable_BOdx16hx2D61sscJwIWsww_wElMophl'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

