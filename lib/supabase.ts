import { createClient } from '@supabase/supabase-js'

// Client-side Supabase instance
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Server-side Supabase instance with service role
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Database types (we'll define these in types/database.ts)
export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          role: 'recruiter' | 'candidate'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'recruiter' | 'candidate'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          role?: 'recruiter' | 'candidate'
          created_at?: string
          updated_at?: string
        }
      }
      interviews: {
        Row: {
          id: string
          title: string
          job_title: string
          difficulty: 'beginner' | 'intermediate' | 'advanced'
          recruiter_id: string
          status: 'draft' | 'active' | 'completed'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          job_title: string
          difficulty?: 'beginner' | 'intermediate' | 'advanced'
          recruiter_id: string
          status?: 'draft' | 'active' | 'completed'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          job_title?: string
          difficulty?: 'beginner' | 'intermediate' | 'advanced'
          recruiter_id?: string
          status?: 'draft' | 'active' | 'completed'
          created_at?: string
          updated_at?: string
        }
      }
      questions: {
        Row: {
          id: string
          interview_id: string
          question_text: string
          question_type: 'technical' | 'behavioral' | 'general'
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          interview_id: string
          question_text: string
          question_type?: 'technical' | 'behavioral' | 'general'
          order_index: number
          created_at?: string
        }
        Update: {
          id?: string
          interview_id?: string
          question_text?: string
          question_type?: 'technical' | 'behavioral' | 'general'
          order_index?: number
          created_at?: string
        }
      }
      responses: {
        Row: {
          id: string
          interview_id: string
          candidate_id: string
          question_id: string
          answer_text: string
          audio_url: string | null
          ai_score: number | null
          ai_feedback: string | null
          created_at: string
        }
        Insert: {
          id?: string
          interview_id: string
          candidate_id: string
          question_id: string
          answer_text: string
          audio_url?: string | null
          ai_score?: number | null
          ai_feedback?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          interview_id?: string
          candidate_id?: string
          question_id?: string
          answer_text?: string
          audio_url?: string | null
          ai_score?: number | null
          ai_feedback?: string | null
          created_at?: string
        }
      }
    }
  }
}
