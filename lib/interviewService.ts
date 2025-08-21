import { supabase } from './supabaseClient'

// Interview types
export interface Interview {
  id: string
  user_id: string
  title: string
  difficulty: 'junior' | 'mid' | 'senior'
  questions: any | null
  question_type: 'preloaded' | 'ai_generated'
  status: 'draft' | 'active' | 'completed'
  created_at: string
  updated_at: string
}

export interface CreateInterviewData {
  title: string
  difficulty: 'junior' | 'mid' | 'senior'
  question_type: 'preloaded' | 'ai_generated'
}

// Interview service functions
export const interviewService = {
  // Get or create a development user ID
  async getDevUserId(): Promise<string> {
    try {
      // First try to get an existing user
      const { data: existingUsers, error: fetchError } = await supabase
        .from('users')
        .select('id')
        .limit(1)

      if (fetchError) throw fetchError

      if (existingUsers && existingUsers.length > 0) {
        console.log('Using existing user ID:', existingUsers[0].id)
        return existingUsers[0].id
      }

      // If no users exist, create a dummy user
      const dummyUserId = '123e4567-e89b-12d3-a456-426614174000'
      const { error: insertError } = await supabase
        .from('users')
        .insert({
          id: dummyUserId,
          email: 'dev@example.com',
          full_name: 'Development User',
          role: 'recruiter'
        })

      if (insertError) {
        console.error('Error creating dummy user:', insertError)
        throw insertError
      }

      console.log('Created dummy user ID:', dummyUserId)
      return dummyUserId
    } catch (error) {
      console.error('Error getting dev user ID:', error)
      // Fallback to hardcoded UUID
      return '123e4567-e89b-12d3-a456-426614174000'
    }
  },

  // Create a new interview
  async createInterview(data: CreateInterviewData): Promise<{ data: Interview | null; error: any }> {
    try {
      console.log('🚀 Starting interview creation...')
      
      // Get a valid user ID
      const userId = await this.getDevUserId()
      
      console.log('✅ Got user ID:', userId)
      console.log('📋 Creating interview with data:', data)

      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Database timeout')), 10000)
      })

      // Create interview with valid user ID
      const createPromise = supabase
        .from('interviews')
        .insert({
          user_id: userId,
          title: data.title,
          difficulty: data.difficulty,
          question_type: data.question_type,
          status: 'draft'
        })
        .select()
        .single()

      const { data: interview, error } = await Promise.race([createPromise, timeoutPromise]) as any

      if (error) {
        console.error('❌ Supabase error:', error)
        throw error
      }
      
      console.log('✅ Interview created successfully:', interview)
      return { data: interview, error: null }
    } catch (error) {
      console.error('❌ Error creating interview:', error)
      return { 
        data: null, 
        error: {
          message: error instanceof Error ? error.message : 'Unknown error occurred'
        }
      }
    }
  },

  // Get all interviews for the current user
  async getUserInterviews(): Promise<{ data: Interview[] | null; error: any }> {
    try {
      const userId = await this.getDevUserId()

      const { data: interviews, error } = await supabase
        .from('interviews')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return { data: interviews, error: null }
    } catch (error) {
      console.error('Error fetching user interviews:', error)
      return { data: null, error }
    }
  },

  // Get a single interview by ID
  async getInterviewById(id: string): Promise<{ data: Interview | null; error: any }> {
    try {
      const { data: interview, error } = await supabase
        .from('interviews')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return { data: interview, error: null }
    } catch (error) {
      console.error('Error fetching interview:', error)
      return { data: null, error }
    }
  },

  // Update an interview
  async updateInterview(id: string, updates: Partial<CreateInterviewData>): Promise<{ data: Interview | null; error: any }> {
    try {
      const { data: interview, error } = await supabase
        .from('interviews')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { data: interview, error: null }
    } catch (error) {
      console.error('Error updating interview:', error)
      return { data: null, error }
    }
  },

  // Delete an interview
  async deleteInterview(id: string): Promise<{ error: any }> {
    try {
      const { error } = await supabase
        .from('interviews')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { error: null }
    } catch (error) {
      console.error('Error deleting interview:', error)
      return { error }
    }
  },

  // Get interview statistics
  async getInterviewStats(): Promise<{ data: any; error: any }> {
    try {
      const userId = await this.getDevUserId()

      const { data: interviews, error } = await supabase
        .from('interviews')
        .select('status, created_at')
        .eq('user_id', userId)

      if (error) throw error

      const stats = {
        total: interviews.length,
        draft: interviews.filter(i => i.status === 'draft').length,
        active: interviews.filter(i => i.status === 'active').length,
        completed: interviews.filter(i => i.status === 'completed').length
      }

      return { data: stats, error: null }
    } catch (error) {
      console.error('Error fetching interview stats:', error)
      return { data: null, error }
    }
  }
}
