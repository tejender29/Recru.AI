import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { jobTitle, difficulty, count = 5 } = await request.json()
    
    console.log('🤖 Generating AI questions for:', { jobTitle, difficulty, count })
    
    // Check if OpenAI API key is available
    const openaiApiKey = process.env.OPENAI_API_KEY
    if (!openaiApiKey) {
      console.warn('⚠️ OpenAI API key not found, using fallback questions')
      
      // Return fallback questions
      const fallbackQuestions = [
        `Tell me about your experience as a ${jobTitle}.`,
        `What are your key strengths in ${jobTitle}?`,
        `Describe a challenging project you worked on in ${jobTitle}.`,
        `How do you stay updated with the latest trends in ${jobTitle}?`,
        `Where do you see yourself in your ${jobTitle} career in 5 years?`
      ]
      
      return NextResponse.json({
        questions: fallbackQuestions.slice(0, count),
        source: 'fallback'
      })
    }
    
    // Generate questions using OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an expert HR interviewer. Generate ${count} professional interview questions for a ${difficulty} level ${jobTitle} position. 
                     Questions should be relevant, challenging, and help assess the candidate's skills, experience, and cultural fit.
                     Return only the questions, one per line, without numbering or additional text.`
          },
          {
            role: 'user',
            content: `Generate ${count} interview questions for a ${difficulty} level ${jobTitle} position.`
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    })
    
    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`)
    }
    
    const data = await response.json()
    const content = data.choices[0]?.message?.content
    
    if (!content) {
      throw new Error('No content received from OpenAI')
    }
    
    // Parse the questions from the response
    const questions = content
      .split('\n')
      .map((q: string) => q.trim())
      .filter((q: string) => q.length > 0)
      .slice(0, count)
    
    console.log('✅ AI questions generated:', questions)
    
    return NextResponse.json({
      questions,
      source: 'openai'
    })
    
  } catch (error) {
    console.error('❌ Error generating questions:', error)
    
    // Extract count from request body for fallback
    let fallbackCount = 5
    try {
      const body = await request.json()
      fallbackCount = body.count || 5
    } catch {
      // If we can't parse the body, use default
    }
    
    // Return fallback questions on error
    const fallbackQuestions = [
      "Tell me about your experience in this role.",
      "What are your strengths and weaknesses?",
      "Where do you see yourself in 5 years?",
      "Why are you interested in this position?",
      "Describe a challenging situation you've faced at work."
    ]
    
    return NextResponse.json({
      questions: fallbackQuestions.slice(0, fallbackCount),
      source: 'fallback',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
