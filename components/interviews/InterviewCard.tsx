import { Calendar, Clock, BarChart3, ExternalLink, Edit, Trash2, BarChart3 as ResultsIcon } from 'lucide-react'
import { Interview } from '@/lib/interviewService'
import Button from '@/components/ui/Button'
import { formatDate } from '@/lib/utils'

interface InterviewCardProps {
  interview: Interview
  onEdit?: (interview: Interview) => void
  onDelete?: (interviewId: string) => void
  onOpen?: (interview: Interview) => void
  onViewResults?: (interview: Interview) => void
}

const InterviewCard = ({ interview, onEdit, onDelete, onOpen, onViewResults }: InterviewCardProps) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'junior':
        return 'bg-green-100 text-green-800'
      case 'mid':
        return 'bg-yellow-100 text-yellow-800'
      case 'senior':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case 'junior':
        return 'Junior'
      case 'mid':
        return 'Mid Level'
      case 'senior':
        return 'Senior'
      default:
        return difficulty
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'active':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'preloaded':
        return 'Preloaded'
      case 'ai_generated':
        return 'AI Generated'
      default:
        return type
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {interview.title}
          </h3>
          <div className="flex items-center space-x-3 text-sm text-gray-500">
            <div className="flex items-center">
              <Calendar size={16} className="mr-1" />
              {formatDate(interview.created_at)}
            </div>
            <div className="flex items-center">
              <Clock size={16} className="mr-1" />
              {getQuestionTypeLabel(interview.question_type)}
            </div>
          </div>
        </div>
        
        {/* Status Badge */}
        <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(interview.status)}`}>
          {interview.status.charAt(0).toUpperCase() + interview.status.slice(1)}
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3 mb-6">
        {/* Difficulty */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Difficulty:</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(interview.difficulty)}`}>
            {getDifficultyLabel(interview.difficulty)}
          </span>
        </div>

        {/* Question Type */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Questions:</span>
          <span className="text-sm font-medium text-gray-900">
            {getQuestionTypeLabel(interview.question_type)}
          </span>
        </div>

        {/* Last Updated */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Last Updated:</span>
          <span className="text-sm text-gray-900">
            {formatDate(interview.updated_at)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          {onEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onEdit(interview)}
              className="text-gray-600 hover:text-gray-900"
            >
              <Edit size={16} className="mr-1" />
              Edit
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(interview.id)}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 size={16} className="mr-1" />
              Delete
            </Button>
          )}
          {onViewResults && interview.status === 'completed' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onViewResults(interview)}
              className="text-blue-600 hover:text-blue-700"
            >
              <ResultsIcon size={16} className="mr-1" />
              View Results
            </Button>
          )}
        </div>

        <div className="flex space-x-2">
          {onViewResults && interview.status === 'completed' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onViewResults(interview)}
            >
              <ResultsIcon size={16} className="mr-1" />
              Results
            </Button>
          )}
          {onOpen && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onOpen(interview)}
            >
              <ExternalLink size={16} className="mr-1" />
              Open Interview
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default InterviewCard
