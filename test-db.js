// Test Supabase database connection
const { createClient } = require('@supabase/supabase-js')

// Load environment variables
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

console.log('Testing Supabase connection...')
console.log('URL:', supabaseUrl ? 'Set' : 'Missing')
console.log('Key:', supabaseKey ? 'Set' : 'Missing')

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Environment variables missing!')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testConnection() {
  try {
    console.log('\n🔍 Testing database connection...')
    
    // Test 1: Check if we can connect
    const { data: testData, error: testError } = await supabase
      .from('interviews')
      .select('count')
      .limit(1)
    
    if (testError) {
      console.error('❌ Database connection failed:', testError.message)
      
      if (testError.message.includes('relation "interviews" does not exist')) {
        console.log('💡 Table "interviews" does not exist!')
        console.log('💡 You need to create the database tables first.')
      }
      
      return
    }
    
    console.log('✅ Database connection successful!')
    console.log('✅ Table "interviews" exists')
    
    // Test 2: Check table structure
    const { data: interviews, error: countError } = await supabase
      .from('interviews')
      .select('*')
      .limit(5)
    
    if (countError) {
      console.error('❌ Error reading interviews:', countError.message)
      return
    }
    
    console.log(`✅ Found ${interviews.length} interviews in database`)
    
    if (interviews.length > 0) {
      console.log('📋 Sample interview:', interviews[0])
    }
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message)
  }
}

testConnection()
