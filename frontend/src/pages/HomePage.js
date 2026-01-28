import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  const features = [
    {
      icon: '🤖',
      title: 'AI-Powered Parsing',
      description: 'Our AI understands context, identifies attendees, extracts action items, and structures your notes automatically.',
    },
    {
      icon: '📋',
      title: 'Multiple Meeting Types',
      description: 'Optimized templates for standups, planning, 1:1s, client calls, brainstorms, and retrospectives.',
    },
    {
      icon: '🎯',
      title: 'Action Item Tracking',
      description: 'Never miss a follow-up. All action items are extracted and tracked in one dashboard.',
    },
    {
      icon: '🔗',
      title: 'Easy Sharing',
      description: 'Generate shareable links to send formatted notes to teammates who missed the meeting.',
    },
    {
      icon: '📤',
      title: 'Export Anywhere',
      description: 'Copy as Markdown, plain text, or formatted content ready for Slack, Notion, or email.',
    },
    {
      icon: '🔒',
      title: 'Private & Secure',
      description: 'Your meeting notes are encrypted and never used for training. Your data stays yours.',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-primary-50">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-dark-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-bold text-xl text-dark-900">MeetNotes AI</span>
            </div>

            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="text-dark-600 hover:text-dark-900 font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-sm hover:shadow-md"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500"></span>
            </span>
            Powered by GPT-4
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-dark-900 mb-6 leading-tight">
            Turn Messy Meeting Notes into{' '}
            <span className="text-gradient bg-gradient-to-r from-primary-500 to-primary-700">
              Structured Summaries
            </span>
          </h1>

          <p className="text-xl text-dark-600 mb-10 max-w-3xl mx-auto leading-relaxed">
            Stop wasting time formatting notes. Paste your raw meeting notes and get
            beautifully structured summaries with action items, decisions, and key
            points in seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 bg-primary-600 text-white font-semibold rounded-xl hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Start Formatting Free →
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 bg-white text-dark-700 font-semibold rounded-xl border border-dark-200 hover:bg-dark-50 transition-all"
            >
              Sign In
            </Link>
          </div>

          <p className="mt-6 text-sm text-dark-500">
            ✓ No credit card required &nbsp; ✓ 10 free processings daily &nbsp; ✓ Cancel anytime
          </p>
        </div>
      </section>

      {/* Demo Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Before */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-dark-500 text-sm font-medium">
                <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs">1</span>
                Your messy notes
              </div>
              <div className="bg-dark-900 rounded-2xl p-6 text-dark-300 font-mono text-sm leading-relaxed">
                <p>standup with john sarah mike</p>
                <p>john - finished auth module will start payment today</p>
                <p>sarah - stuck on css bug needs help from mike</p>
                <p>discussed deadline - moved to friday</p>
                <p>john will email client about delay</p>
                <p>next standup tomorrow 10am</p>
              </div>
            </div>

            {/* After */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-dark-500 text-sm font-medium">
                <span className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs">2</span>
                Formatted output
              </div>
              <div className="bg-white rounded-2xl border border-dark-200 p-6 shadow-lg">
                <h3 className="text-lg font-bold text-dark-900 mb-3">📝 Standup - Jan 27, 2025</h3>

                <div className="space-y-4 text-sm">
                  <div>
                    <h4 className="font-semibold text-dark-700 mb-1">👥 Attendees</h4>
                    <p className="text-dark-600">John, Sarah, Mike</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-dark-700 mb-1">🔄 Updates</h4>
                    <ul className="text-dark-600 space-y-1">
                      <li>✅ John: Completed auth module, starting payment</li>
                      <li>🚫 Sarah: Blocked on CSS bug, needs Mike's help</li>
                      <li>🔄 Mike: Will help Sarah, continue API work</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-dark-700 mb-1">🎯 Action Items</h4>
                    <ul className="text-dark-600 space-y-1">
                      <li>☐ <strong>John:</strong> Email client about delay</li>
                      <li>☐ <strong>Mike:</strong> Help Sarah with CSS bug</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-semibold text-dark-700 mb-1">📅 Next Meeting</h4>
                    <p className="text-dark-600">Tomorrow, 10:00 AM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-dark-900 mb-4">
              Everything you need for meeting notes
            </h2>
            <p className="text-lg text-dark-600 max-w-2xl mx-auto">
              More than just formatting. Track action items, share with your team, and never lose important decisions.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 border border-dark-100 hover:border-primary-200 hover:shadow-lg transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-2xl mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-dark-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-dark-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-primary-600 to-primary-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to transform your meeting notes?
          </h2>
          <p className="text-xl text-primary-100 mb-10">
            Join thousands of professionals who save hours every week.
          </p>
          <Link
            to="/register"
            className="inline-block px-8 py-4 bg-white text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Get Started Free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-dark-900 text-dark-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-semibold text-white">MeetNotes AI</span>
          </div>

          <p className="text-sm">
            © 2025 MeetNotes AI. Built with ❤️ for productive teams.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
