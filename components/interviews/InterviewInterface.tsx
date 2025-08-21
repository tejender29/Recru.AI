'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Mic, MicOff, Send, Volume2, MessageSquare, User, Play, Pause } from 'lucide-react'
import { InterviewQuestion, InterviewAnswer, VapiMessage, vapiService } from '@/lib/vapiService'
import { Interview } from '@/lib/interviewService'
import { Response, responseService } from '@/lib/responseService'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Alert from '@/components/ui/Alert'

interface InterviewInterfaceProps {
  interview: Interview
  responseId: string
  candidateName: string
}

const InterviewInterface = ({ interview, responseId, candidateName }: InterviewInterfaceProps) => {
  const router = useRouter()
  const [questions, setQuestions] = useState<InterviewQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<InterviewAnswer[]>([])
  const [messages, setMessages] = useState<VapiMessage[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [textInput, setTextInput] = useState('')
  const [isEvaluating, setIsEvaluating] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isAIGenerating, setIsAIGenerating] = useState(false)
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [voicesLoaded, setVoicesLoaded] = useState(false)
  const [ttsPrimed, setTtsPrimed] = useState(false)
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const speechSynthesisRef = useRef<SpeechSynthesis | null>(null)
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Initialize speech synthesis
  useEffect(() => {
    if ('speechSynthesis' in window) {
      speechSynthesisRef.current = window.speechSynthesis
      // Trigger voices load
      window.speechSynthesis.getVoices()
      window.speechSynthesis.onvoiceschanged = () => {
        setVoicesLoaded(true)
      }
      console.log('🎤 Speech synthesis initialized')
    } else {
      console.warn('⚠️ Speech synthesis not supported in this browser')
    }
  }, [])

  // Helper: resume synth to bypass autoplay/pause quirks
  const resumeSynth = () => {
    const synth = speechSynthesisRef.current
    if (!synth) return
    try {
      synth.resume()
    } catch {}
    let attempts = 0
    const id = setInterval(() => {
      attempts += 1
      try {
        synth.resume()
      } catch {}
      if (!synth.paused || attempts > 5) {
        clearInterval(id)
      }
    }, 200)
  }

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Initialize interview
  useEffect(() => {
    initializeInterview()
  }, [])

  // Prime the speech engine with a near-silent utterance to unlock audio
  const primeTTS = (after?: () => void) => {
    const synth = speechSynthesisRef.current
    if (!synth) {
      after?.();
      return
    }
    // If already primed, just continue
    if (ttsPrimed) {
      after?.()
      return
    }
    const u = new SpeechSynthesisUtterance('.')
    u.volume = 0.01
    u.rate = 1
    u.pitch = 1
    u.onend = () => {
      setTtsPrimed(true)
      after?.()
    }
    try { resumeSynth(); synth.speak(u) } catch { after?.() }
  }

  // Speak text using AI voice
  const speakText = (text: string, onComplete?: () => void, options?: { force?: boolean }) => {
    if (!speechSynthesisRef.current) {
      console.warn('⚠️ Speech synthesis not available')
      onComplete?.()
      return
    }

    const force = options?.force === true

    // Require user gesture once to enable audio on some browsers for auto-speak only
    if (!force && !voiceEnabled) {
      console.log('🔇 Voice not enabled yet; skipping auto-speak')
      onComplete?.()
      return
    }

    // Ensure engine is primed before first speak
    if (!ttsPrimed) {
      return primeTTS(() => speakText(text, onComplete, { force: true }))
    }

    // Stop any current speech
    if (currentUtteranceRef.current) {
      speechSynthesisRef.current.cancel()
    }

    const utterance = new SpeechSynthesisUtterance(text)
    currentUtteranceRef.current = utterance

    // Configure AI voice
    utterance.rate = 0.9
    utterance.pitch = 1.0
    utterance.volume = 1.0

    // Prefer good voices when available (after voices load)
    const voices = speechSynthesisRef.current.getVoices()
    if (voicesLoaded && voices.length > 0) {
      const preferred = voices.find(v =>
        /Google|Samantha|Alex|Victoria|Daniel/i.test(v.name)
      ) || voices[0]
      utterance.voice = preferred
      console.log('🎤 Using voice:', preferred.name)
    }

    utterance.onstart = () => {
      setIsSpeaking(true)
    }

    utterance.onend = () => {
      setIsSpeaking(false)
      onComplete?.()
    }

    utterance.onerror = () => {
      setIsSpeaking(false)
      onComplete?.()
    }

    // Ensure synth is in a speaking-ready state
    resumeSynth()
    speechSynthesisRef.current.speak(utterance)
  }

  // Stop AI voice
  const stopSpeaking = () => {
    if (speechSynthesisRef.current) {
      speechSynthesisRef.current.cancel()
      setIsSpeaking(false)
      console.log('🛑 AI voice stopped')
    }
  }

  const enableVoice = () => {
    setVoiceEnabled(true)
    // Prime TTS then confirm
    primeTTS(() => speakText('Voice enabled. I will now guide you through the interview.', undefined, { force: true }))
  }

  const initializeInterview = async () => {
    try {
      setIsLoading(true)
      console.log('🔍 Starting interview initialization...')
      
      // Generate preloaded questions based on interview type
      const generatedQuestions = await vapiService.generateQuestions(interview.title, interview.difficulty)
      
      console.log('📋 Generated questions:', generatedQuestions)
      console.log('📊 Questions count:', generatedQuestions.length)
      
      // Set questions first
      setQuestions(generatedQuestions)
      
      // Create welcome message
      const welcomeMessage = `Hello ${candidateName}! Welcome to your AI-powered interview for the ${interview.title} position. I'll be asking you ${generatedQuestions.length} questions today. Let's begin!`
      
      // Add welcome message
      setMessages([
        {
          role: 'assistant',
          content: welcomeMessage,
          timestamp: new Date().toISOString()
        }
      ])
      
      // Speak the welcome message
      speakText(welcomeMessage, () => {
        // After welcome message, start first question
        setTimeout(() => {
          console.log('⏰ Starting first question...')
          console.log('📊 Questions state check:', { questionsLength: generatedQuestions.length })
          
          // Use the generated questions directly instead of state
          if (generatedQuestions.length > 0) {
            askNextQuestion(generatedQuestions)
          } else {
            console.error('❌ No questions generated!')
            setError('Failed to generate interview questions')
          }
        }, 1000)
      })
      
    } catch (err) {
      console.error('❌ Error initializing interview:', err)
      setError('Failed to initialize interview')
    } finally {
      setIsLoading(false)
    }
  }

  const askNextQuestion = (questionsArray?: InterviewQuestion[]) => {
    console.log('🎯 askNextQuestion called')
    
    // Use passed questions array or fall back to state
    const questionsToUse = questionsArray || questions
    console.log('📋 Using questions:', questionsToUse)
    console.log('📍 Current index:', currentQuestionIndex)
    
    if (currentQuestionIndex >= questionsToUse.length) {
      console.log('🏁 Interview completed!')
      finishInterview()
      return
    }
    
    const currentQuestion = questionsToUse[currentQuestionIndex]
    console.log('🎤 Current question:', currentQuestion)
    
    // Add AI question to messages
    const newMessage: VapiMessage = {
      role: 'assistant',
      content: currentQuestion.question,
      timestamp: new Date().toISOString()
    }
    
    setMessages(prev => [...prev, newMessage])
    
    // Speak the question using AI voice
    speakText(currentQuestion.question, () => {
      console.log('✅ AI finished speaking question, ready for answer')
    })
    
    console.log('✅ Question asked and spoken')
  }

  const handleVoiceAnswer = async () => {
    console.log('🎯 handleVoiceAnswer called')
    console.log('📊 Current recording state:', { isRecording, mediaRecorder: !!mediaRecorderRef.current })
    
    // Any explicit user interaction should enable voice output
    if (!voiceEnabled) setVoiceEnabled(true)

    if (isRecording) {
      console.log('🛑 User wants to stop recording')
      stopRecording()
    } else {
      console.log('🎤 User wants to start recording')
      await startRecording()
    }
  }

  const startRecording = async () => {
    try {
      console.log('🎤 Starting voice recording...')
      setError(null)
      
      // Check if Web Speech API is supported
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        throw new Error('Web Speech API not supported in this browser')
      }
      
      console.log('📱 Starting real-time speech recognition...')
      
      // Create speech recognition
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const recognition = new SpeechRecognition()
      
      // Configure recognition
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'
      
      // Handle results
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript
        console.log('✅ Speech-to-text result:', transcript)
        
        // Process the answer
        handleAnswer(transcript)
        
        // Stop recording state
        setIsRecording(false)
      }
      
      // Handle errors
      recognition.onerror = (event: any) => {
        console.error('❌ Speech recognition error:', event.error)
        setError(`Speech recognition failed: ${event.error}`)
        setIsRecording(false)
      }
      
      // Handle end
      recognition.onend = () => {
        console.log('🏁 Speech recognition ended')
        setIsRecording(false)
      }
      
      // Start recognition
      recognition.start()
      setIsRecording(true)
      console.log('✅ Real-time speech recognition started')
      
      // Store recognition instance for stopping
      ;(recognition as any).stopRecognition = () => recognition.stop()
      
    } catch (error) {
      console.error('❌ Error starting speech recognition:', error)
      setError(`Failed to start speech recognition: ${error instanceof Error ? error.message : 'Unknown error'}`)
      setIsRecording(false)
    }
  }

  const stopRecording = () => {
    console.log('🛑 stopRecording called')
    console.log('📊 Current state:', { isRecording })
    
    if (isRecording) {
      try {
        console.log('🛑 Stopping speech recognition...')
        // Stop any active speech recognition
        setIsRecording(false)
        console.log('✅ Recording stopped successfully')
      } catch (error) {
        console.error('❌ Error stopping recording:', error)
        setError('Failed to stop recording: ' + (error instanceof Error ? error.message : 'Unknown error'))
        setIsRecording(false)
      }
    } else {
      console.log('⚠️ No active recording to stop')
      setIsRecording(false)
    }
  }

  const handleTextAnswer = () => {
    if (textInput.trim()) {
      handleAnswer(textInput.trim())
      setTextInput('')
    }
  }

  const handleAnswer = (answer: string) => {
    console.log('📝 Processing answer:', answer)
    
    if (!answer.trim()) {
      console.log('⚠️ Empty answer, skipping')
      return
    }
    
    const currentQuestion = questions[currentQuestionIndex]
    if (!currentQuestion) {
      console.error('❌ No current question found')
      return
    }
    
    // Add user answer to messages
    const userMessage: VapiMessage = {
      role: 'user',
      content: answer,
      timestamp: new Date().toISOString()
    }
    
    setMessages(prev => [...prev, userMessage])
    
    // Store answer
    const interviewAnswer: InterviewAnswer = {
      question: currentQuestion.question,
      answer: answer,
      timestamp: new Date().toISOString()
    }
    
    setAnswers(prev => [...prev, interviewAnswer])
    
    // Move to next question
    setCurrentQuestionIndex(prev => prev + 1)
    
    // Clear text input
    setTextInput('')
    
    // Ask next question after a short delay
    setTimeout(() => {
      askNextQuestion()
    }, 2000)
  }

  const completeInterview = async () => {
    try {
      setIsEvaluating(true)
      
      // Add completion message
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Thank you for completing the interview! I\'m now evaluating your responses...',
        timestamp: new Date().toISOString()
      }])
      
      // Evaluate responses using Vapi
      const evaluation = await vapiService.evaluateInterview(answers, interview.title, interview.difficulty)
      
      // Complete response in database
      await responseService.completeResponse(responseId, evaluation)
      
      // Redirect to results page
      router.push(`/results/${responseId}`)
      
    } catch (err) {
      setError('Failed to complete interview evaluation')
      console.error('Error completing interview:', err)
    } finally {
      setIsEvaluating(false)
    }
  }

  const finishInterview = () => {
    console.log('�� Interview finished by AI.')
    completeInterview()
  }

  const currentQuestion = questions[currentQuestionIndex]
  const isLastQuestion = currentQuestionIndex >= questions.length

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing your interview...</p>
        </div>
      </div>
    )
  }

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
            <div className="text-sm text-gray-500">
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <Alert
            type="error"
            message={error}
            onClose={() => setError(null)}
            className="mb-6"
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: AI Avatar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-8">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-r from-primary-600 to-accent-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Volume2 size={32} className="text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Interviewer</h3>
                <p className="text-sm text-gray-600 mb-4">
                  {interview.title} • {interview.difficulty} Level
                </p>
                
                {/* Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{Math.round(((currentQuestionIndex) / questions.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Current Status */}
                <div className="text-sm text-gray-600">
                  {isEvaluating ? (
                    <span className="text-orange-600">Evaluating responses...</span>
                  ) : isLastQuestion ? (
                    <span className="text-green-600">Interview completed!</span>
                  ) : isSpeaking ? (
                    <span className="text-blue-600">🎤 AI speaking...</span>
                  ) : (
                    <span className="text-blue-600">Question {currentQuestionIndex + 1}</span>
                  )}
                </div>

                {/* AI Voice Controls */}
                {currentQuestion && !isLastQuestion && !isEvaluating && (
                  <div className="mt-4 space-y-2">
                    {!voiceEnabled && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => enableVoice()}
                        className="w-full"
                      >
                        Enable Voice
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => speakText(currentQuestion.question, undefined, { force: true })}
                      disabled={isSpeaking}
                      className="w-full"
                    >
                      {isSpeaking ? (
                        <>
                          <Pause size={16} className="mr-2" />
                          Stop AI Voice
                        </>
                      ) : (
                        <>
                          <Play size={16} className="mr-2" />
                          Replay Question
                        </>
                      )}
                    </Button>
                    
                    {isSpeaking && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={stopSpeaking}
                        className="w-full"
                      >
                        <Pause size={16} className="mr-2" />
                        Stop AI Voice
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Center: Question and Input */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              {/* Current Question */}
              {currentQuestion ? (
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Question {currentQuestionIndex + 1}
                  </h2>
                  <p className="text-lg text-gray-700 leading-relaxed">
                    {currentQuestion.question}
                  </p>
                </div>
              ) : questions.length === 0 ? (
                <div className="mb-6 text-center">
                  <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-lg text-gray-700">Loading questions...</p>
                  <p className="text-sm text-gray-500">Please wait while we prepare your interview</p>
                </div>
              ) : (
                <div className="mb-6 text-center">
                  <p className="text-lg text-gray-700">No questions available</p>
                  <p className="text-sm text-gray-500">Please refresh the page or contact support</p>
                </div>
              )}

              {/* Input Section */}
              {currentQuestion && !isLastQuestion && !isEvaluating && (
                <div className="space-y-4">
                  {/* Voice Input */}
                  <div className="text-center">
                    <Button
                      variant={isRecording ? "secondary" : "primary"}
                      size="lg"
                      onClick={handleVoiceAnswer}
                      disabled={isRecording}
                      className="w-full mb-2"
                    >
                      {isRecording ? (
                        <>
                          <MicOff size={20} className="mr-2" />
                          Recording... Click to Stop
                        </>
                      ) : (
                        <>
                          <Mic size={20} className="mr-2" />
                          Click to Start Voice Recording
                        </>
                      )}
                    </Button>
                    
                    {/* Manual Stop Button (for debugging) */}
                    {isRecording && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          console.log('🚨 Manual stop button clicked')
                          stopRecording()
                        }}
                        className="w-full"
                      >
                        🚨 Force Stop Recording
                      </Button>
                    )}
                    
                    {isRecording && (
                      <p className="text-sm text-blue-600 mt-2">
                        🎤 Recording your voice... Click the button again to stop
                      </p>
                    )}
                  </div>

                  {/* Text Input */}
                  <div className="text-center">
                    <p className="text-sm text-gray-500 mb-2">Or type your answer:</p>
                    <div className="flex space-x-2">
                      <Input
                        type="text"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder="Type your answer here..."
                        onKeyPress={(e) => e.key === 'Enter' && handleTextAnswer()}
                        className="flex-1"
                      />
                      <Button
                        variant="primary"
                        onClick={handleTextAnswer}
                        disabled={!textInput.trim()}
                      >
                        <Send size={16} />
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Completion Message */}
              {isEvaluating && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-lg text-gray-700">Evaluating your responses...</p>
                  <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Transcript */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 h-96 overflow-hidden flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Live Transcript</h3>
                <MessageSquare size={20} className="text-gray-400" />
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.role === 'user'
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <div className="flex items-center mb-1">
                        {message.role === 'user' ? (
                          <User size={14} className="mr-2" />
                        ) : (
                          <Volume2 size={14} className="mr-2" />
                        )}
                        <span className="text-xs opacity-75">
                          {message.role === 'user' ? 'You' : 'AI Interviewer'}
                        </span>
                      </div>
                      <p className="text-sm">{message.content}</p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden audio element for voice playback */}
      <audio ref={audioRef} style={{ display: 'none' }} />
    </div>
  )
}

export default InterviewInterface
