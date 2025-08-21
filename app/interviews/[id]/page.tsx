'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { User, Play, ArrowLeft } from 'lucide-react'
import { interviewService, Interview } from '@/lib/interviewService'
import { responseService } from '@/lib/responseService'
import InterviewInterface from '@/components/interviews/InterviewInterface'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Alert from '@/components/ui/Alert'

export default function InterviewPage() {
  const params = useParams()
  const router = useRouter()
  const interviewId = params.id as string
  
  const [interview, setInterview] = useState<Interview | null>(null)
  const [candidateName, setCandidateName] = useState('')
  const [responseId, setResponseId] = useState<string | null>(null)
  const [isStarted, setIsStarted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  // Fetch interview details
  useEffect(() => {
    fetchInterview()
  }, [interviewId])

  const fetchInterview = async () => {
    try {
      setLoading(true)
      const { data, error } = await interviewService.getInterviewById(interviewId)
      
      if (error) {
        setError('Interview not found or access denied')
        return
      }
      
      setInterview(data)
    } catch (err) {
      setError('Failed to load interview')
      console.error('Error fetching interview:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleStartInterview = async () => {
    if (!candidateName.trim()) {
      setFormError('Please enter your name')
      return
    }

    if (!interview) {
      setError('Interview not found')
      return
    }

    try {
      setLoading(true)
      
      // Create a new response record
      const { data: response, error } = await responseService.createResponse({
        interview_id: interviewId,
        candidate_name: candidateName.trim()
      })

      if (error) {
        setError('Failed to start interview')
        return
      }

      if (response) {
        setResponseId(response.id)
        setIsStarted(true)
      }
    } catch (err) {
      setError('Failed to start interview')
      console.error('Error starting interview:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading interview...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <Alert
            type="error"
            message={error}
            className="mb-6"
          />
          <Button
            variant="primary"
            onClick={handleBack}
          >
            <ArrowLeft size={16} className="mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  if (!interview) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Interview not found</p>
          <Button
            variant="primary"
            onClick={handleBack}
            className="mt-4"
          >
            <ArrowLeft size={16} className="mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  // If interview has started, show the interface
  if (isStarted && responseId && interview) {
    return (
      <InterviewInterface
        interview={interview}
        responseId={responseId}
        candidateName={candidateName}
      />
    )
  }

  // Show interview start page
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-primary-600 to-accent-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Recru.AI Interview</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBack}
            >
              <ArrowLeft size={16} className="mr-2" />
              Back
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to Your Interview
          </h1>
          <p className="text-xl text-gray-600">
            Get ready for an AI-powered interview experience
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Interview Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Interview Details
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Position</label>
                <p className="text-lg text-gray-900">{interview.title}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Difficulty Level</label>
                <p className="text-lg text-gray-900 capitalize">{interview.difficulty}</p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Question Type</label>
                <p className="text-lg text-gray-900">
                  {interview.question_type === 'preloaded' ? 'Preloaded Questions' : 'AI-Generated Questions'}
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium text-gray-700">Estimated Duration</label>
                <p className="text-lg text-gray-900">10-15 minutes</p>
              </div>
            </div>

            {/* What to Expect */}
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">What to Expect</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• AI-powered voice and text questions</li>
                <li>• Real-time voice recording or text input</li>
                <li>• Live transcript of your conversation</li>
                <li>• Instant AI evaluation and feedback</li>
              </ul>
            </div>
          </div>

          {/* Right: Start Form */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Start Your Interview
            </h2>
            
            <form onSubmit={(e) => { e.preventDefault(); handleStartInterview(); }} className="space-y-6">
              <div>
                <label htmlFor="candidateName" className="block text-sm font-medium text-gray-700 mb-2">
                  Your Full Name *
                </label>
                <Input
                  id="candidateName"
                  type="text"
                  value={candidateName}
                  onChange={(e) => {
                    setCandidateName(e.target.value)
                    if (formError) setFormError(null)
                  }}
                  placeholder="Enter your full name"
                  error={formError || undefined}
                  required
                />
              </div>

              {/* Requirements */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Requirements</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• A quiet environment for voice recording</li>
                  <li>• Microphone access (for voice answers)</li>
                  <li>• Stable internet connection</li>
                  <li>• 10-15 minutes of uninterrupted time</li>
                </ul>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading || !candidateName.trim()}
                className="w-full"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Starting...
                  </>
                ) : (
                  <>
                    <Play size={20} className="mr-2" />
                    Start Interview
                  </>
                )}
              </Button>
            </form>

            {/* Tips */}
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h3 className="text-sm font-semibold text-green-900 mb-2">💡 Tips for Success</h3>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• Speak clearly and at a normal pace</li>
                <li>• Provide specific examples in your answers</li>
                <li>• Take your time to think before responding</li>
                <li>• Be honest and authentic in your responses</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
