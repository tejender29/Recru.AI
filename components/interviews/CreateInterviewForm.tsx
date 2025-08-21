'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Save, ArrowLeft } from 'lucide-react'
import { interviewService, CreateInterviewData } from '@/lib/interviewService'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Alert from '@/components/ui/Alert'

interface CreateInterviewFormProps {
  onSuccess?: () => void
}

const CreateInterviewForm = ({ onSuccess }: CreateInterviewFormProps) => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<CreateInterviewData>({
    title: '',
    difficulty: 'mid',
    question_type: 'preloaded'
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Clear error when user starts typing
    if (error) setError(null)
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}

    if (!formData.title.trim()) {
      errors.title = 'Job title is required'
    } else if (formData.title.length < 3) {
      errors.title = 'Job title must be at least 3 characters'
    }

    if (!formData.difficulty) {
      errors.difficulty = 'Difficulty level is required'
    }

    if (!formData.question_type) {
      errors.question_type = 'Question type is required'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    setError(null)

    try {
      console.log('🚀 Form submission started...')
      
      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout - please try again')), 15000)
      })

      const createPromise = interviewService.createInterview(formData)
      
      const { data, error } = await Promise.race([createPromise, timeoutPromise]) as any
      
      if (error) {
        console.error('❌ Interview creation failed:', error)
        setError(error.message || 'Failed to create interview')
        return
      }

      if (data) {
        console.log('✅ Interview created successfully:', data)
        setError(null)
        
        // Call success callback if provided
        if (onSuccess) {
          onSuccess()
        } else {
          // Redirect to dashboard
          router.push('/dashboard')
        }
      }
    } catch (err: any) {
      console.error('❌ Form submission error:', err)
      setError(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    router.push('/dashboard')
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCancel}
            className="mr-4"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Dashboard
          </Button>
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Create New Interview
        </h1>
        <p className="text-gray-600">
          Set up your AI-powered interview with custom questions and difficulty levels.
        </p>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError(null)}
          className="mb-6"
        />
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Job Title */}
        <Input
          type="text"
          name="title"
          label="Job Title"
          value={formData.title}
          onChange={handleChange}
          error={formErrors.title}
          placeholder="e.g., Frontend Developer, Data Scientist, Product Manager"
          required
        />

        {/* Difficulty Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulty Level *
          </label>
          <select
            name="difficulty"
            value={formData.difficulty}
            onChange={handleChange}
            aria-label="Select difficulty level"
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors duration-200 ${
              formErrors.difficulty ? 'border-red-300 focus:ring-red-500' : 'border-gray-300'
            }`}
          >
            <option value="junior">Junior Level</option>
            <option value="mid">Mid Level</option>
            <option value="senior">Senior Level</option>
          </select>
          {formErrors.difficulty && (
            <p className="mt-1 text-sm text-red-600">{formErrors.difficulty}</p>
          )}
        </div>

        {/* Question Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Question Type *
          </label>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="radio"
                name="question_type"
                value="preloaded"
                checked={formData.question_type === 'preloaded'}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <div className="ml-3">
                <span className="text-sm font-medium text-gray-900">Preloaded Questions</span>
                <p className="text-sm text-gray-500">Use our curated question bank for this role</p>
              </div>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                name="question_type"
                value="ai_generated"
                checked={formData.question_type === 'ai_generated'}
                onChange={handleChange}
                className="w-4 h-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <div className="ml-3">
                <span className="text-sm font-medium text-gray-900">AI-Generated Questions</span>
                <p className="text-sm text-gray-500">Let AI create custom questions based on the job title</p>
              </div>
            </label>
          </div>
          {formErrors.question_type && (
            <p className="mt-1 text-sm text-red-600">{formErrors.question_type}</p>
          )}
        </div>

        {/* Info Box */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                What happens next?
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>After creating your interview, you'll be able to:</p>
                <ul className="list-disc list-inside mt-1 space-y-1">
                  <li>Review and customize questions</li>
                  <li>Share the interview link with candidates</li>
                  <li>Monitor candidate responses in real-time</li>
                  <li>Get AI-powered evaluation results</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-4 pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Creating...
              </>
            ) : (
              <>
                <Save size={20} className="mr-2" />
                Create Interview
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}

export default CreateInterviewForm
