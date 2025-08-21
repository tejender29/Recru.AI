// Vapi API Service for AI-powered interviews
// Documentation: https://docs.vapi.ai/

export interface VapiCall {
  id: string
  status: 'queued' | 'ringing' | 'in-progress' | 'completed' | 'busy' | 'no-answer' | 'canceled' | 'failed'
  transcript?: string
  messages?: VapiMessage[]
}

export interface VapiMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export interface VapiEvaluation {
  score: number
  strengths: string[]
  weaknesses: string[]
  feedback: string
  overall_assessment: string
}

export interface InterviewQuestion {
  id: string
  question: string
  type: 'technical' | 'behavioral' | 'general'
  order: number
}

export interface InterviewAnswer {
  question: string
  answer: string
  timestamp: string
}

// Mock questions for development (replace with actual Vapi API calls)
const MOCK_QUESTIONS = {
  'Frontend Developer': [
    "Can you explain the difference between React hooks and class components?",
    "How would you optimize the performance of a React application?",
    "Describe a challenging bug you've encountered and how you solved it.",
    "What's your experience with state management libraries like Redux or Zustand?",
    "How do you ensure your code is accessible and follows web standards?"
  ],
  'Data Scientist': [
    "Can you explain the difference between supervised and unsupervised learning?",
    "How would you handle missing data in a dataset?",
    "Describe a machine learning project you've worked on from start to finish.",
    "What's your experience with deep learning frameworks like TensorFlow or PyTorch?",
    "How do you evaluate the performance of a machine learning model?"
  ],
  'Product Manager': [
    "How do you prioritize features in a product roadmap?",
    "Describe a time when you had to make a difficult product decision.",
    "How do you gather and analyze user feedback?",
    "What's your approach to working with engineering and design teams?",
    "How do you measure the success of a product feature?"
  ]
}

export const vapiService = {
  // Initialize Vapi client
  initVapi() {
    const apiKey = process.env.NEXT_PUBLIC_VAPI_API_KEY
    if (!apiKey) {
      console.warn('Vapi API key not found. Using mock mode.')
      return null
    }
    
    // In production, you would initialize the Vapi SDK here
    // For now, we'll use mock implementations
    return {
      apiKey,
      isMock: true
    }
  },

  // Generate questions for an interview
  async generateQuestions(jobTitle: string, difficulty: string): Promise<InterviewQuestion[]> {
    console.log('📋 Generating questions for:', jobTitle, difficulty)
    
    // Use preloaded questions by default (more reliable)
    const questions = MOCK_QUESTIONS[jobTitle as keyof typeof MOCK_QUESTIONS] || [
      "Tell me about your experience in this role.",
      "What are your strengths and weaknesses?",
      "Where do you see yourself in 5 years?",
      "Why are you interested in this position?",
      "Describe a challenging situation you've faced at work."
    ]
    
    console.log('✅ Using preloaded questions:', questions.length, 'questions')
    
    return questions.map((question, index) => ({
      id: `preloaded_q_${Date.now()}_${index}`,
      question,
      type: 'general' as const,
      order: index + 1
    }))
  },

  // Start a Vapi call
  async startCall(interviewId: string, candidateName: string): Promise<{ callId: string; error?: string }> {
    const client = this.initVapi()
    
    if (client?.isMock) {
      // Mock implementation
      return {
        callId: `mock_call_${Date.now()}`,
      }
    }

    // Production Vapi API call
    try {
      const response = await fetch('https://api.vapi.ai/call', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${client?.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          assistant: {
            name: 'Interview Assistant',
            model: {
              provider: 'openai',
              model: 'gpt-4',
              temperature: 0.7
            },
            prompt: `You are conducting an interview for ${candidateName}. 
                     Be professional, ask clear questions, and provide constructive feedback.
                     Interview ID: ${interviewId}`,
            voice: 'jennifer',
            firstMessage: `Hello ${candidateName}! Welcome to your AI-powered interview. I'll be asking you several questions today. Let's begin!`
          },
          phoneNumberId: 'your_phone_number_id', // Configure in Vapi dashboard
          customer: {
            number: '+1234567890' // This would be the candidate's phone number
          }
        })
      })

      if (!response.ok) {
        throw new Error('Failed to start call')
      }

      const data = await response.json()
      return {
        callId: data.id
      }
    } catch (error) {
      console.error('Error starting call:', error)
      return {
        callId: '',
        error: 'Failed to start interview call'
      }
    }
  },

  // Get call status and transcript
  async getCallStatus(callId: string): Promise<VapiCall | null> {
    const client = this.initVapi()
    
    if (client?.isMock) {
      // Mock implementation
      return {
        id: callId,
        status: 'completed',
        transcript: 'Mock interview transcript...',
        messages: [
          {
            role: 'assistant',
            content: 'Hello! Welcome to your interview.',
            timestamp: new Date().toISOString()
          },
          {
            role: 'user',
            content: 'Thank you, I\'m ready to begin.',
            timestamp: new Date().toISOString()
          }
        ]
      }
    }

    // Production Vapi API call
    try {
      const response = await fetch(`https://api.vapi.ai/call/${callId}`, {
        headers: {
          'Authorization': `Bearer ${client?.apiKey}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to get call status')
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Error getting call status:', error)
      return null
    }
  },

  // Evaluate interview responses
  async evaluateInterview(answers: InterviewAnswer[], jobTitle: string, difficulty: string): Promise<VapiEvaluation> {
    const client = this.initVapi()
    
    if (client?.isMock) {
      // Mock evaluation
      const mockScore = Math.floor(Math.random() * 40) + 60 // 60-100
      return {
        score: mockScore,
        strengths: [
          'Good communication skills',
          'Relevant experience',
          'Clear thinking process'
        ],
        weaknesses: [
          'Could provide more specific examples',
          'Technical depth could be improved'
        ],
        feedback: 'Overall, the candidate demonstrated solid understanding of the role requirements.',
        overall_assessment: mockScore >= 80 ? 'Excellent' : mockScore >= 70 ? 'Good' : 'Needs Improvement'
      }
    }

    // Production Vapi API call
    try {
      const response = await fetch('https://api.vapi.ai/assistant', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${client?.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: 'Evaluation Assistant',
          model: {
            provider: 'openai',
            model: 'gpt-4',
            temperature: 0.3
          },
          prompt: `Evaluate this interview for a ${difficulty} level ${jobTitle} position.
                   Provide a score (0-100), strengths, weaknesses, and overall feedback.
                   Format the response as JSON with fields: score, strengths (array), weaknesses (array), feedback, overall_assessment.
                   
                   Interview answers:
                   ${answers.map(a => `Q: ${a.question}\nA: ${a.answer}`).join('\n\n')}`
        })
      })

      if (!response.ok) {
        throw new Error('Failed to evaluate interview')
      }

      const data = await response.json()
      // Parse the evaluation response
      return data.evaluation || this.evaluateInterview(answers, jobTitle, difficulty)
    } catch (error) {
      console.error('Error evaluating interview:', error)
      // Fallback to mock evaluation
      return this.evaluateInterview(answers, jobTitle, difficulty)
    }
  },

  // WebSocket connection for real-time conversation (mock implementation)
  createWebSocketConnection(callId: string, onMessage: (message: VapiMessage) => void) {
    const client = this.initVapi()
    
    if (client?.isMock) {
      // Mock WebSocket simulation
      console.log('Mock WebSocket connection established')
      
      // Simulate incoming messages
      setTimeout(() => {
        onMessage({
          role: 'assistant',
          content: 'Hello! Welcome to your AI-powered interview. Let\'s begin with the first question.',
          timestamp: new Date().toISOString()
        })
      }, 1000)

      return {
        send: (message: string) => {
          console.log('Mock message sent:', message)
          // Simulate response
          setTimeout(() => {
            onMessage({
              role: 'assistant',
              content: 'Thank you for your answer. Here\'s the next question...',
              timestamp: new Date().toISOString()
            })
          }, 2000)
        },
        close: () => {
          console.log('Mock WebSocket connection closed')
        }
      }
    }

    // Production WebSocket implementation
    // This would connect to Vapi's real-time API
    return null
  }
}
