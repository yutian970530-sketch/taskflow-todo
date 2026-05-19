import { createClient } from '@supabase/supabase-js';

/**
 * Supabase 客户端 —— 单例模式，全局复用
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase 配置未设置。请复制 .env.example 为 .env 并填入你的 Supabase 项目凭据。'
  );
}

export const supabase = createClient(
  supabaseUrl || 'http://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  }
);
