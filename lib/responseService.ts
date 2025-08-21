import { supabase } from './supabaseClient'
import { InterviewAnswer, VapiEvaluation } from './vapiService'

// Response types
export interface Response {
  id: string
  interview_id: string
  candidate_name: string
  answers: InterviewAnswer[]
  evaluation: VapiEvaluation | null
  status: 'in_progress' | 'completed'
  created_at: string
  updated_at: string
}

export interface CreateResponseData {
  interview_id: string
  candidate_name: string
}

// Response service functions
export const responseService = {
  // Create a new response
  async createResponse(data: CreateResponseData): Promise<{ data: Response | null; error: any }> {
    try {
      const { data: response, error } = await supabase
        .from('responses')
        .insert({
          interview_id: data.interview_id,
          candidate_name: data.candidate_name,
          answers: [],
          status: 'in_progress'
        })
        .select()
        .single()

      if (error) throw error
      return { data: response, error: null }
    } catch (error) {
      console.error('Error creating response:', error)
      return { data: null, error }
    }
  },

  // Get a response by ID
  async getResponseById(id: string): Promise<{ data: Response | null; error: any }> {
    try {
      const { data: response, error } = await supabase
        .from('responses')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      return { data: response, error: null }
    } catch (error) {
      console.error('Error fetching response:', error)
      return { data: null, error }
    }
  },

  // Update response with answers
  async updateResponse(id: string, answers: InterviewAnswer[]): Promise<{ data: Response | null; error: any }> {
    try {
      const { data: response, error } = await supabase
        .from('responses')
        .update({
          answers,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { data: response, error: null }
    } catch (error) {
      console.error('Error updating response:', error)
      return { data: null, error }
    }
  },

  // Complete response with evaluation
  async completeResponse(id: string, evaluation: VapiEvaluation): Promise<{ data: Response | null; error: any }> {
    try {
      const { data: response, error } = await supabase
        .from('responses')
        .update({
          evaluation,
          status: 'completed',
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return { data: response, error: null }
    } catch (error) {
      console.error('Error completing response:', error)
      return { data: null, error }
    }
  },

  // Get all responses for an interview (for recruiter)
  async getResponsesByInterviewId(interviewId: string): Promise<{ data: Response[] | null; error: any }> {
    try {
      const { data: responses, error } = await supabase
        .from('responses')
        .select('*')
        .eq('interview_id', interviewId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return { data: responses, error: null }
    } catch (error) {
      console.error('Error fetching responses:', error)
      return { data: null, error }
    }
  },

  // Get the most recent response for an interview
  async getLatestResponseByInterviewId(interviewId: string): Promise<{ data: Response | null; error: any }> {
    try {
      const { data: response, error } = await supabase
        .from('responses')
        .select('*')
        .eq('interview_id', interviewId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      if (error) throw error
      return { data: response, error: null }
    } catch (error) {
      console.error('Error fetching latest response:', error)
      return { data: null, error }
    }
  },

  // Delete a response
  async deleteResponse(id: string): Promise<{ error: any }> {
    try {
      const { error } = await supabase
        .from('responses')
        .delete()
        .eq('id', id)

      if (error) throw error
      return { error: null }
    } catch (error) {
      console.error('Error deleting response:', error)
      return { error }
    }
  }
}
