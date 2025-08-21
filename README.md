# Recru.AI - AI-Powered Recruiting Platform

An intelligent recruiting platform that allows recruiters to create AI-powered interviews, share links with candidates, and receive automated evaluation results.

## 🚀 Features

- **AI-Powered Interviews**: Create intelligent interviews with voice and text capabilities
- **Automated Evaluations**: Get instant AI-generated scores and feedback
- **Real-time Analytics**: Track candidate performance and interview progress
- **Responsive Design**: Mobile-first approach with beautiful UI
- **Secure Authentication**: Google and email/password authentication via Supabase

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: TailwindCSS with custom design system
- **Backend**: Supabase (Auth, Database, Storage, Real-time)
- **AI Integration**: Vapi API for voice interviews
- **UI Components**: Custom components with Lucide React icons
- **Forms**: React Hook Form for form management
- **Notifications**: React Hot Toast for user feedback

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Vapi API account (for voice interviews)

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone <repository-url>
cd Recru.AI
```

### 2. Install dependencies
```bash
npm install
# or
yarn install
```

### 3. Set up environment variables
Copy the example environment file and fill in your credentials:
```bash
cp env.example .env.local
```

Fill in the following variables in `.env.local`:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Vapi API Configuration
VAPI_API_KEY=your_vapi_api_key
NEXT_PUBLIC_VAPI_API_KEY=your_vapi_api_key

# Next.js Configuration
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
```

### 4. Set up Supabase Database

Create the following tables in your Supabase database:

#### Users Table
```sql
CREATE TABLE users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'recruiter' CHECK (role IN ('recruiter', 'candidate')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Interviews Table
```sql
CREATE TABLE interviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  job_title TEXT NOT NULL,
  difficulty TEXT DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  recruiter_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Questions Table
```sql
CREATE TABLE questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type TEXT DEFAULT 'general' CHECK (question_type IN ('technical', 'behavioral', 'general')),
  order_index INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

#### Responses Table
```sql
CREATE TABLE responses (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
  candidate_id UUID REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  answer_text TEXT NOT NULL,
  audio_url TEXT,
  ai_score DECIMAL(3,2),
  ai_feedback TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 5. Run the development server
```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## 📁 Project Structure

```
Recru.AI/
├── app/                    # Next.js 14 app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Home page
│   └── globals.css        # Global styles
├── components/            # Reusable UI components
├── lib/                   # Utility functions and configurations
│   ├── supabase.ts       # Supabase client configuration
│   └── utils.ts          # Helper functions
├── types/                 # TypeScript type definitions
├── public/               # Static assets
└── package.json          # Dependencies and scripts
```

## 🎨 Design System

The project uses a custom design system built with TailwindCSS:

- **Primary Colors**: Blue gradient (#3b82f6 to #1d4ed8)
- **Secondary Colors**: Gray scale (#64748b to #0f172a)
- **Accent Colors**: Orange gradient (#f26b31 to #bc3a18)
- **Typography**: Inter font family
- **Components**: Custom button, card, and form components

## 🔧 Development Phases

1. **Phase 1**: Project setup ✅
2. **Phase 2**: Landing Page UI
3. **Phase 3**: Supabase Auth + Dashboard
4. **Phase 4**: Interview creation flow
5. **Phase 5**: Interview screen with Vapi integration
6. **Phase 6**: Results page
7. **Phase 7**: Testing & polishing

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email support@recru.ai or create an issue in the repository.
