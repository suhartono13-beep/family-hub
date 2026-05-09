export const runtime = 'edge' // 这行告诉 Cloudflare 使用边缘模式运行
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'

// 这里的变量会自动读取你 .env.local 里的配置
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// 创建并导出客户端
export const supabase = createClient(supabaseUrl, supabaseAnonKey)