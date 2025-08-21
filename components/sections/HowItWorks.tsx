import { FileText, Share2, BarChart3 } from 'lucide-react'

const HowItWorks = () => {
  const steps = [
    {
      icon: FileText,
      title: 'Create Interview',
      description: 'Set up your interview with AI-generated questions tailored to the job role and difficulty level.',
      color: 'primary'
    },
    {
      icon: Share2,
      title: 'Share Link',
      description: 'Send a unique interview link to candidates. They can complete the interview at their own pace.',
      color: 'accent'
    },
    {
      icon: BarChart3,
      title: 'Review Results',
      description: 'Get instant AI-powered evaluations with detailed insights, scores, and recommendations.',
      color: 'secondary'
    }
  ]

  const getColorClasses = (color: string) => {
    const colors = {
      primary: 'bg-primary-100 text-primary-600',
      accent: 'bg-accent-100 text-accent-600',
      secondary: 'bg-secondary-100 text-secondary-600'
    }
    return colors[color as keyof typeof colors] || colors.primary
  }

  return (
    <section id="how-it-works" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our AI-powered platform streamlines your hiring process in three simple steps
          </p>
        </div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((step, index) => {
            const IconComponent = step.icon
            return (
              <div key={index} className="relative">
                {/* Step Number */}
                <div className="absolute -top-4 -left-4 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                  {index + 1}
                </div>

                {/* Step Card */}
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 card-hover h-full">
                  {/* Icon */}
                  <div className={`w-16 h-16 ${getColorClasses(step.color)} rounded-xl flex items-center justify-center mb-6`}>
                    <IconComponent size={32} />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Connector Line (except for last item) */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-6 w-12 h-0.5 bg-gradient-to-r from-primary-200 to-transparent transform -translate-y-1/2"></div>
                )}
              </div>
            )
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center mt-16">
          <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-2xl p-8 max-w-2xl mx-auto">
            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
              Ready to Transform Your Hiring?
            </h3>
            <p className="text-gray-600 mb-6">
              Join thousands of recruiters who are already using AI to make better hiring decisions.
            </p>
            <button className="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors duration-200 btn-hover">
              Get Started Free
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
