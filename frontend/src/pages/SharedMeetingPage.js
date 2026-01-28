import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import { meetingService } from '../services/meetingService';
import Button from '../components/common/Button';

const SharedMeetingPage = () => {
  const { slug } = useParams();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchSharedMeeting();
  }, [slug]);

  const fetchSharedMeeting = async () => {
    setLoading(true);
    try {
      const response = await meetingService.getSharedMeeting(slug);
      setMeeting(response.data);
    } catch (err) {
      setError(err.error || 'Meeting not found or link has expired');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(meeting.formattedOutput?.markdown || '');
      setCopied(true);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-dark-900 mb-2">Meeting Not Found</h1>
          <p className="text-dark-500 mb-6">{error}</p>
          <Link to="/">
            <Button variant="primary">Go to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-50">
      {/* Header */}
      <header className="bg-white border-b border-dark-200">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <span className="font-bold text-lg text-dark-900">MeetNotes AI</span>
          </Link>

          <Link to="/register">
            <Button variant="primary" size="small">
              Try Free
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Shared badge */}
        <div className="mb-6 inline-flex items-center gap-2 px-3 py-1.5 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          Shared Meeting Notes
        </div>

        {/* Meeting Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-dark-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-5 border-b border-dark-100 bg-dark-50">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-dark-900">{meeting.title}</h1>
                <div className="flex items-center gap-3 mt-2 text-sm text-dark-500">
                  <span className="inline-flex items-center gap-1 bg-primary-100 text-primary-700 px-2 py-0.5 rounded-md font-medium">
                    {meeting.type}
                  </span>
                  <span>
                    {new Date(meeting.createdAt).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>

              <Button
                variant="secondary"
                size="small"
                onClick={handleCopy}
                icon={
                  copied ? (
                    <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  )
                }
              >
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="markdown-content prose prose-sm max-w-none">
              <ReactMarkdown>{meeting.formattedOutput?.markdown || ''}</ReactMarkdown>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 bg-gradient-to-r from-primary-600 to-primary-700 rounded-2xl p-8 text-center text-white">
          <h2 className="text-xl font-bold mb-2">Want to format your own meeting notes?</h2>
          <p className="text-primary-100 mb-6">
            Join thousands of professionals who save hours every week with AI-powered meeting notes.
          </p>
          <Link to="/register">
            <Button
              variant="secondary"
              className="bg-white text-primary-700 hover:bg-primary-50"
            >
              Get Started Free →
            </Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-200 mt-12">
        <div className="max-w-4xl mx-auto px-4 py-6 text-center text-sm text-dark-500">
          © 2025 MeetNotes AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default SharedMeetingPage;
