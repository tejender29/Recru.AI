'use client'

import { useState, useEffect } from 'react'
import { User, Session } from '@supabase/supabase-js'
import { supabase, authHelpers, User as UserType } from '@/lib/supabaseClient'

interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
  error: string | null
}

export const useAuth = () => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    session: null,
    loading: true,
    error: null
  })

  const [userProfile, setUserProfile] = useState<UserType | null>(null)

  // Initialize auth state
  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        const { session, error } = await authHelpers.getCurrentSession()
        if (error) throw error

        setAuthState(prev => ({
          ...prev,
          session,
          user: session?.user || null,
          loading: false
        }))

        if (session?.user) {
          await fetchUserProfile(session.user.id)
        }
      } catch (error) {
        console.error('Error getting initial session:', error)
        setAuthState(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to load session'
        }))
      }
    }

    getInitialSession()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setAuthState(prev => ({
          ...prev,
          session,
          user: session?.user || null,
          loading: false
        }))

        if (session?.user) {
          await fetchUserProfile(session.user.id)
        } else {
          setUserProfile(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  // Fetch user profile from database
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      setUserProfile(data)
    } catch (error) {
      console.error('Error fetching user profile:', error)
    }
  }

  // Create or update user profile
  const upsertUserProfile = async (user: User) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .upsert({
          id: user.id,
          email: user.email!,
          full_name: user.user_metadata?.full_name || null,
          avatar_url: user.user_metadata?.avatar_url || null,
          role: 'recruiter', // Default role
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) throw error
      setUserProfile(data)
      return { data, error: null }
    } catch (error) {
      console.error('Error upserting user profile:', error)
      return { data: null, error }
    }
  }

  // Sign up with email and password
  const signUp = async (email: string, password: string, fullName?: string) => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const { data, error } = await authHelpers.signUp(email, password, fullName)
      if (error) throw error

      if (data.user) {
        await upsertUserProfile(data.user)
      }

      return { data, error: null }
    } catch (error: any) {
      const errorMessage = error.message || 'Sign up failed'
      setAuthState(prev => ({ ...prev, error: errorMessage }))
      return { data: null, error: errorMessage }
    } finally {
      setAuthState(prev => ({ ...prev, loading: false }))
    }
  }

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const { data, error } = await authHelpers.signIn(email, password)
      if (error) throw error

      if (data.user) {
        await fetchUserProfile(data.user.id)
      }

      return { data, error: null }
    } catch (error: any) {
      const errorMessage = error.message || 'Sign in failed'
      setAuthState(prev => ({ ...prev, error: errorMessage }))
      return { data: null, error: errorMessage }
    } finally {
      setAuthState(prev => ({ ...prev, loading: false }))
    }
  }

  // Sign in with Google
  const signInWithGoogle = async () => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const { data, error } = await authHelpers.signInWithGoogle()
      if (error) throw error
      return { data, error: null }
    } catch (error: any) {
      const errorMessage = error.message || 'Google sign in failed'
      setAuthState(prev => ({ ...prev, error: errorMessage }))
      return { data: null, error: errorMessage }
    } finally {
      setAuthState(prev => ({ ...prev, loading: false }))
    }
  }

  // Sign out
  const signOut = async () => {
    setAuthState(prev => ({ ...prev, loading: true, error: null }))
    
    try {
      const { error } = await authHelpers.signOut()
      if (error) throw error

      setUserProfile(null)
      return { error: null }
    } catch (error: any) {
      const errorMessage = error.message || 'Sign out failed'
      setAuthState(prev => ({ ...prev, error: errorMessage }))
      return { error: errorMessage }
    } finally {
      setAuthState(prev => ({ ...prev, loading: false }))
    }
  }

  // Clear error
  const clearError = () => {
    setAuthState(prev => ({ ...prev, error: null }))
  }

  return {
    user: authState.user,
    session: authState.session,
    userProfile,
    loading: authState.loading,
    error: authState.error,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
    clearError
  }
}
