import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!  // ← Service Role Key
const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!
const clerkSecretKey = process.env.CLERK_SECRET_KEY!

// 普通客户端（前端用，受 RLS 限制）
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// 服务端客户端（后端用，绕过 RLS）
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)