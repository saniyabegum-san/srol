import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Category, Priority } from '../types'

export type Database = {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string
          user_id: string
          title: string
          category: Category
          priority: Priority
          due: string
          completed: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          category: Category
          priority: Priority
          due: string
          completed?: boolean
          created_at?: string
        }
        Update: {
          title?: string
          category?: Category
          priority?: Priority
          due?: string
          completed?: boolean
        }
        Relationships: []
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

type SupabaseConfiguration = {
  client: SupabaseClient<Database> | null
  error: string | null
}

function configureSupabase(): SupabaseConfiguration {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

  if (!url || !anonKey) {
    return {
      client: null,
      error: 'Supabase is not configured. Add the project URL and public anon key to the Cloudflare build variables, then redeploy.',
    }
  }

  try {
    const parsedUrl = new URL(url)
    if (parsedUrl.protocol !== 'https:' && parsedUrl.hostname !== 'localhost' && parsedUrl.hostname !== '127.0.0.1') {
      return {
        client: null,
        error: 'VITE_SUPABASE_URL must use HTTPS, except when using a local Supabase instance.',
      }
    }
  } catch {
    return {
      client: null,
      error: 'VITE_SUPABASE_URL must be a valid URL.',
    }
  }

  return { client: createClient<Database>(url, anonKey), error: null }
}

const configuration = configureSupabase()

export const supabase = configuration.client
export const supabaseConfigurationError = configuration.error
