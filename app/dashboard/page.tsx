'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut, Plus, Calendar, Users, TrendingUp, RefreshCw, BarChart3 } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { interviewService, Interview } from '@/lib/interviewService'
import { responseService } from '@/lib/responseService'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'
import InterviewCard from '@/components/interviews/InterviewCard'
import InterviewAnalytics from '@/components/analytics/InterviewAnalytics'

export default function DashboardPage() {
  const router = useRouter()
  const { user, userProfile, signOut, error, clearError } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [interviewError, setInterviewError] = useState<string | null>(null)

  // Fetch interviews on component mount
  useEffect(() => {
    fetchInterviews()
  }, [])

  const fetchInterviews = async () => {
    try {
      setLoading(true)
      
      // TEMPORARY: Bypass authentication for development
      console.log('🔧 Development mode: Bypassing authentication')
      
      // Use the same dummy user ID that works in interviewService
      const dummyUserId = '123e4567-e89b-12d3-a456-426614174000'
      
      // Direct database query to get all interviews
      const { data: allInterviews, error } = await interviewService.getUserInterviews()
      
      if (error) {
        console.error('❌ Error fetching interviews:', error)
        setInterviewError('Failed to load interviews')
      } else {
        console.log('✅ Interviews loaded successfully:', allInterviews)
        setInterviews(allInterviews || [])
        setInterviewError(null)
      }
    } catch (err) {
      console.error('❌ Unexpected error:', err)
      setInterviewError('Failed to load interviews')
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchInterviews()
    setRefreshing(false)
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    const { error } = await signOut()
    if (!error) {
      router.push('/')
    }
    setIsLoggingOut(false)
  }

  const handleCreateInterview = () => {
    router.push('/interviews/create')
  }

  const handleEditInterview = (interview: Interview) => {
    // TODO: Implement edit functionality in future phase
    console.log('Edit interview:', interview.id)
  }

  const handleDeleteInterview = async (interviewId: string) => {
    if (!confirm('Are you sure you want to delete this interview?')) return

    try {
      const { error } = await interviewService.deleteInterview(interviewId)
      
      if (error) {
        setInterviewError('Failed to delete interview')
      } else {
        // Remove from local state
        setInterviews(prev => prev.filter(i => i.id !== interviewId))
        setInterviewError(null)
      }
    } catch (err) {
      setInterviewError('Failed to delete interview')
    }
  }

  const handleOpenInterview = (interview: Interview) => {
    // Open interview in new tab for candidate access
    window.open(`/interviews/${interview.id}`, '_blank')
  }

  const handleViewResults = async (interview: Interview) => {
    try {
      // Get the most recent response for this interview
      const { data: response, error } = await responseService.getLatestResponseByInterviewId(interview.id)
      
      if (error || !response) {
        alert('No completed interviews found for this position.')
        return
      }
      
      // Open results page in new tab
      window.open(`/results/${response.id}`, '_blank')
    } catch (err) {
      console.error('Error fetching results:', err)
      alert('Failed to load results. Please try again.')
    }
  }

  // Stats data
  const stats = [
    {
      title: 'Total Interviews',
      value: interviews.length.toString(),
      icon: Calendar,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Active Interviews',
      value: interviews.filter(i => i.status === 'active').length.toString(),
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Completed',
      value: interviews.filter(i => i.status === 'completed').length.toString(),
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ]

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              {/* Logo */}
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-r from-primary-600 to-accent-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">R</span>
                </div>
                <span className="text-xl font-bold text-gray-900">Recru.AI</span>
              </div>

              {/* User Menu */}
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {userProfile?.full_name || user?.email}
                  </p>
                  <p className="text-xs text-gray-500">Recruiter</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <LogOut size={16} className="mr-2" />
                  {isLoggingOut ? 'Signing out...' : 'Sign out'}
                </Button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Error Alerts */}
          {error && (
            <Alert
              type="error"
              message={error}
              onClose={clearError}
              className="mb-6"
            />
          )}
          
          {interviewError && (
            <Alert
              type="error"
              message={interviewError}
              onClose={() => setInterviewError(null)}
              className="mb-6"
            />
          )}

          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Welcome back, {userProfile?.full_name?.split(' ')[0] || 'Recruiter'}! 👋
            </h1>
            <p className="text-gray-600">
              Ready to create your next AI-powered interview?
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {stats.map((stat, index) => {
              const IconComponent = stat.icon
              return (
                <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center">
                    <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center mr-4`}>
                      <IconComponent className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">
                  Quick Actions
                </h2>
                <p className="text-gray-600">
                  Create your next AI-powered interview or manage existing ones
                </p>
              </div>
              <div className="flex space-x-3 mt-4 sm:mt-0">
                <Button
                  variant="outline"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  size="sm"
                >
                  <RefreshCw size={16} className={`mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
                <Button
                  variant="primary"
                  onClick={handleCreateInterview}
                >
                  <Plus size={20} className="mr-2" />
                  Create New Interview
                </Button>
              </div>
            </div>
          </div>

          {/* Analytics Section */}
          {interviews.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Interview Analytics
              </h2>
              <InterviewAnalytics interviews={interviews} />
            </div>
          )}

          {/* Your Interviews Section */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Your Interviews
              </h2>
              <div className="text-sm text-gray-500">
                {loading ? 'Loading...' : `${interviews.length} interview${interviews.length !== 1 ? 's' : ''}`}
              </div>
            </div>
            
            {loading ? (
              // Loading State
              <div className="text-center py-12">
                <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading your interviews...</p>
              </div>
            ) : interviews.length === 0 ? (
              // Empty State
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No interviews yet
                </h3>
                <p className="text-gray-600 mb-6 max-w-sm mx-auto">
                  Create your first AI-powered interview to start screening candidates efficiently.
                </p>
                <Button
                  variant="primary"
                  onClick={handleCreateInterview}
                >
                  <Plus size={20} className="mr-2" />
                  Create Your First Interview
                </Button>
              </div>
            ) : (
              // Interview List
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {interviews.map((interview) => (
                  <InterviewCard
                    key={interview.id}
                    interview={interview}
                    onEdit={handleEditInterview}
                    onDelete={handleDeleteInterview}
                    onOpen={handleOpenInterview}
                    onViewResults={handleViewResults}
                  />
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
