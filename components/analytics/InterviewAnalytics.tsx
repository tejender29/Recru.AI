'use client'

import { useState, useEffect } from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  BarChart3,
  Target
} from 'lucide-react'
import { responseService, Response } from '@/lib/responseService'
import { interviewService, Interview } from '@/lib/interviewService'

interface InterviewAnalyticsProps {
  interviews: Interview[]
}

interface AnalyticsData {
  totalInterviews: number
  completedInterviews: number
  averageScore: number
  passRate: number
  topStrengths: string[]
  topWeaknesses: string[]
  recentResponses: Response[]
}

const InterviewAnalytics = ({ interviews }: InterviewAnalyticsProps) => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalytics()
  }, [interviews])

  const fetchAnalytics = async () => {
    try {
      setLoading(true)
      
      // Get all responses for all interviews
      const allResponses: Response[] = []
      
      for (const interview of interviews) {
        const { data: responses } = await responseService.getResponsesByInterviewId(interview.id)
        if (responses) {
          allResponses.push(...responses)
        }
      }

      // Calculate analytics
      const completedResponses = allResponses.filter(r => r.status === 'completed' && r.evaluation)
      const totalInterviews = interviews.length
      const completedInterviews = completedResponses.length
      
      // Calculate average score
      const totalScore = completedResponses.reduce((sum, response) => {
        return sum + (response.evaluation?.score || 0)
      }, 0)
      const averageScore = completedInterviews > 0 ? Math.round(totalScore / completedInterviews) : 0
      
      // Calculate pass rate (score >= 60)
      const passedInterviews = completedResponses.filter(r => (r.evaluation?.score || 0) >= 60).length
      const passRate = completedInterviews > 0 ? Math.round((passedInterviews / completedInterviews) * 100) : 0
      
      // Get top strengths and weaknesses
      const allStrengths: string[] = []
      const allWeaknesses: string[] = []
      
      completedResponses.forEach(response => {
        if (response.evaluation?.strengths) {
          allStrengths.push(...response.evaluation.strengths)
        }
        if (response.evaluation?.weaknesses) {
          allWeaknesses.push(...response.evaluation.weaknesses)
        }
      })
      
      // Count occurrences and get top 3
      const strengthCounts = allStrengths.reduce((acc, strength) => {
        acc[strength] = (acc[strength] || 0) + 1
        return acc
      }, {} as Record<string, number>)
      
      const weaknessCounts = allWeaknesses.reduce((acc, weakness) => {
        acc[weakness] = (acc[weakness] || 0) + 1
        return acc
      }, {} as Record<string, number>)
      
      const topStrengths = Object.entries(strengthCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([strength]) => strength)
      
      const topWeaknesses = Object.entries(weaknessCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 3)
        .map(([weakness]) => weakness)

      setAnalytics({
        totalInterviews,
        completedInterviews,
        averageScore,
        passRate,
        topStrengths,
        topWeaknesses,
        recentResponses: allResponses.slice(0, 5) // Last 5 responses
      })
      
    } catch (err) {
      setError('Failed to load analytics')
      console.error('Error fetching analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="text-center py-8">
          <AlertCircle size={32} className="text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    )
  }

  if (!analytics) {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart3 size={24} className="text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Interviews</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.totalInterviews}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle size={24} className="text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.completedInterviews}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Target size={24} className="text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg Score</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.averageScore}%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <TrendingUp size={24} className="text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Pass Rate</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.passRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Strengths */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp size={20} className="mr-2 text-green-600" />
            Top Strengths
          </h3>
          {analytics.topStrengths.length > 0 ? (
            <ul className="space-y-3">
              {analytics.topStrengths.map((strength, index) => (
                <li key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{strength}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 italic">No data available yet</p>
          )}
        </div>

        {/* Top Weaknesses */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingDown size={20} className="mr-2 text-orange-600" />
            Areas for Improvement
          </h3>
          {analytics.topWeaknesses.length > 0 ? (
            <ul className="space-y-3">
              {analytics.topWeaknesses.map((weakness, index) => (
                <li key={index} className="flex items-center">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mr-3"></div>
                  <span className="text-gray-700">{weakness}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 italic">No data available yet</p>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      {analytics.recentResponses.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Clock size={20} className="mr-2" />
            Recent Activity
          </h3>
          <div className="space-y-3">
            {analytics.recentResponses.map((response) => (
              <div key={response.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <Users size={16} className="text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{response.candidate_name}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(response.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {response.evaluation?.score || 'N/A'}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {response.status === 'completed' ? 'Completed' : 'In Progress'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default InterviewAnalytics
