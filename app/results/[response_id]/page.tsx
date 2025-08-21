'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { 
  ArrowLeft, 
  Download, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  User, 
  Calendar,
  Star,
  MessageSquare,
  BarChart3
} from 'lucide-react'
import { responseService, Response } from '@/lib/responseService'
import { interviewService, Interview } from '@/lib/interviewService'
import Button from '@/components/ui/Button'
import Alert from '@/components/ui/Alert'

export default function ResultsPage() {
  const params = useParams()
  const router = useRouter()
  const responseId = params.response_id as string
  
  const [response, setResponse] = useState<Response | null>(null)
  const [interview, setInterview] = useState<Interview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)

  // Fetch response and interview data
  useEffect(() => {
    fetchResults()
  }, [responseId])

  const fetchResults = async () => {
    try {
      setLoading(true)
      
      // Fetch response data
      const { data: responseData, error: responseError } = await responseService.getResponseById(responseId)
      
      if (responseError || !responseData) {
        setError('Results not found or access denied')
        return
      }
      
      setResponse(responseData)
      
      // Fetch interview data
      const { data: interviewData, error: interviewError } = await interviewService.getInterviewById(responseData.interview_id)
      
      if (interviewError || !interviewData) {
        setError('Interview details not found')
        return
      }
      
      setInterview(interviewData)
      
    } catch (err) {
      setError('Failed to load results')
      console.error('Error fetching results:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPDF = async () => {
    try {
      setDownloading(true)
      
      // Mock PDF generation - in production, use jsPDF or similar
      console.log('Generating PDF report...')
      
      // Simulate PDF generation delay
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Create a mock download link
      const blob = new Blob(['Mock PDF content'], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `interview-results-${response?.candidate_name}-${new Date().toISOString().split('T')[0]}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      
    } catch (err) {
      setError('Failed to download PDF')
      console.error('Error downloading PDF:', err)
    } finally {
      setDownloading(false)
    }
  }

  const handleBackToHome = () => {
    router.push('/')
  }

  const handleBackToDashboard = () => {
    router.push('/dashboard')
  }

  // Helper function to get score color
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-100'
    if (score >= 60) return 'bg-yellow-100'
    return 'bg-red-100'
  }

  const getScoreBorderColor = (score: number) => {
    if (score >= 80) return 'border-green-200'
    if (score >= 60) return 'border-yellow-200'
    return 'border-red-200'
  }

  // Helper function to get performance level
  const getPerformanceLevel = (score: number) => {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Very Good'
    if (score >= 70) return 'Good'
    if (score >= 60) return 'Satisfactory'
    return 'Needs Improvement'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your results...</p>
        </div>
      </div>
    )
  }

  if (error || !response || !interview) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <Alert
            type="error"
            message={error || 'Results not found'}
            className="mb-6"
          />
          <Button
            variant="primary"
            onClick={handleBackToHome}
          >
            <ArrowLeft size={16} className="mr-2" />
            Return to Home
          </Button>
        </div>
      </div>
    )
  }

  const evaluation = response.evaluation
  const score = evaluation?.score || 0
  const strengths = evaluation?.strengths || []
  const weaknesses = evaluation?.weaknesses || []
  const feedback = evaluation?.feedback || 'No feedback available'
  const overallAssessment = evaluation?.overall_assessment || 'No assessment available'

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
              <span className="text-xl font-bold text-gray-900">Interview Results</span>
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadPDF}
                disabled={downloading}
              >
                {downloading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-600 border-t-transparent rounded-full animate-spin mr-2"></div>
                    Generating...
                  </>
                ) : (
                  <>
                    <Download size={16} className="mr-2" />
                    Download PDF
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleBackToHome}
              >
                <ArrowLeft size={16} className="mr-2" />
                Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Interview Results
              </h1>
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 text-sm text-gray-600">
                <div className="flex items-center">
                  <User size={16} className="mr-2" />
                  <span>{response.candidate_name}</span>
                </div>
                <div className="flex items-center">
                  <BarChart3 size={16} className="mr-2" />
                  <span>{interview.title}</span>
                </div>
                <div className="flex items-center">
                  <Calendar size={16} className="mr-2" />
                  <span>{new Date(response.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 lg:mt-0">
              <Button
                variant="primary"
                onClick={handleBackToDashboard}
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Score and Assessment */}
          <div className="lg:col-span-1 space-y-6">
            {/* Score Card */}
            <div className={`bg-white rounded-xl shadow-sm border ${getScoreBorderColor(score)} p-6`}>
              <div className="text-center">
                <div className={`w-24 h-24 ${getScoreBgColor(score)} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <span className={`text-3xl font-bold ${getScoreColor(score)}`}>
                    {score}
                  </span>
                </div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Overall Score</h2>
                <p className={`text-lg font-medium ${getScoreColor(score)} mb-2`}>
                  {getPerformanceLevel(score)}
                </p>
                <div className="flex items-center justify-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={20}
                      className={`${
                        i < Math.floor(score / 20) 
                          ? 'text-yellow-400 fill-current' 
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Overall Assessment */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp size={20} className="mr-2" />
                Overall Assessment
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {overallAssessment}
              </p>
            </div>

            {/* Detailed Feedback */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MessageSquare size={20} className="mr-2" />
                Detailed Feedback
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {feedback}
              </p>
            </div>
          </div>

          {/* Right Column: Strengths, Weaknesses, and Transcript */}
          <div className="lg:col-span-2 space-y-6">
            {/* Strengths and Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strengths */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <CheckCircle size={20} className="mr-2 text-green-600" />
                  Key Strengths
                </h3>
                {strengths.length > 0 ? (
                  <ul className="space-y-2">
                    {strengths.map((strength, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700">{strength}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">No specific strengths identified</p>
                )}
              </div>

              {/* Weaknesses */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <AlertCircle size={20} className="mr-2 text-orange-600" />
                  Areas for Improvement
                </h3>
                {weaknesses.length > 0 ? (
                  <ul className="space-y-2">
                    {weaknesses.map((weakness, index) => (
                      <li key={index} className="flex items-start">
                        <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 mr-3 flex-shrink-0"></div>
                        <span className="text-gray-700">{weakness}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 italic">No specific areas for improvement identified</p>
                )}
              </div>
            </div>

            {/* Interview Transcript */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <MessageSquare size={20} className="mr-2" />
                Interview Transcript
              </h3>
              
              {response.answers && response.answers.length > 0 ? (
                <div className="space-y-6">
                  {response.answers.map((answer, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="mb-3">
                        <h4 className="font-semibold text-gray-900 mb-2">
                          Question {index + 1}
                        </h4>
                        <p className="text-gray-700 bg-gray-50 p-3 rounded">
                          {answer.question}
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">
                          Your Answer
                        </h4>
                        <p className="text-gray-700 bg-blue-50 p-3 rounded">
                          {answer.answer}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 italic">No transcript available</p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-8 flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Button
            variant="primary"
            onClick={handleDownloadPDF}
            disabled={downloading}
            size="lg"
          >
            {downloading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Generating PDF...
              </>
            ) : (
              <>
                <Download size={20} className="mr-2" />
                Download Full Report
              </>
            )}
          </Button>
          <Button
            variant="outline"
            onClick={handleBackToHome}
            size="lg"
          >
            <ArrowLeft size={20} className="mr-2" />
            Return to Home
          </Button>
        </div>
      </div>
    </div>
  )
}
