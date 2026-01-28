import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import Button from '../common/Button';

const FormattedOutput = ({ meeting, actionItems, onSave, onShare }) => {
  const [activeTab, setActiveTab] = useState('preview');
  const [copied, setCopied] = useState(false);

  const handleCopy = async (content) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy');
    }
  };

  const tabs = [
    { id: 'preview', label: 'Preview' },
    { id: 'markdown', label: 'Markdown' },
    { id: 'plain', label: 'Plain Text' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-dark-200 overflow-hidden animate-slide-up">
      {/* Header */}
      <div className="px-6 py-4 border-b border-dark-100 bg-dark-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-dark-900">
              {meeting.title || 'Meeting Notes'}
            </h3>
            <p className="text-sm text-dark-500">
              {meeting.type && (
                <span className="inline-flex items-center gap-1 bg-primary-100 text-primary-700 px-2 py-0.5 rounded-md text-xs font-medium mr-2">
                  {meeting.type}
                </span>
              )}
              {new Date(meeting.createdAt || Date.now()).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="small"
              onClick={() => handleCopy(meeting.formattedOutput?.markdown || '')}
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

            {onShare && (
              <Button
                variant="secondary"
                size="small"
                onClick={onShare}
                icon={
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                }
              >
                Share
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mt-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-dark-500 hover:text-dark-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {activeTab === 'preview' && (
          <div className="markdown-content prose prose-sm max-w-none">
            <ReactMarkdown>{meeting.formattedOutput?.markdown || ''}</ReactMarkdown>
          </div>
        )}

        {activeTab === 'markdown' && (
          <div className="relative">
            <pre className="bg-dark-900 text-dark-100 p-4 rounded-xl overflow-x-auto text-sm">
              <code>{meeting.formattedOutput?.markdown || ''}</code>
            </pre>
            <button
              onClick={() => handleCopy(meeting.formattedOutput?.markdown || '')}
              className="absolute top-2 right-2 p-2 bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4 text-dark-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            </button>
          </div>
        )}

        {activeTab === 'plain' && (
          <div className="relative">
            <pre className="bg-dark-50 text-dark-800 p-4 rounded-xl overflow-x-auto text-sm whitespace-pre-wrap">
              {meeting.formattedOutput?.plain || ''}
            </pre>
            <button
              onClick={() => handleCopy(meeting.formattedOutput?.plain || '')}
              className="absolute top-2 right-2 p-2 bg-dark-200 hover:bg-dark-300 rounded-lg transition-colors"
            >
              <svg className="w-4 h-4 text-dark-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Action Items Section */}
      {actionItems && actionItems.length > 0 && (
        <div className="px-6 pb-6">
          <div className="border-t border-dark-100 pt-6">
            <h4 className="text-sm font-semibold text-dark-800 mb-4 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                <svg className="w-3.5 h-3.5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </span>
              Action Items ({actionItems.length})
            </h4>

            <div className="space-y-2">
              {actionItems.map((item, index) => (
                <div
                  key={item._id || index}
                  className="flex items-start gap-3 p-3 bg-dark-50 rounded-lg"
                >
                  <div className={`w-5 h-5 rounded border-2 flex-shrink-0 mt-0.5 ${
                    item.status === 'completed'
                      ? 'bg-green-500 border-green-500'
                      : 'border-dark-300'
                  }`}>
                    {item.status === 'completed' && (
                      <svg className="w-full h-full text-white p-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm ${item.status === 'completed' ? 'text-dark-500 line-through' : 'text-dark-800'}`}>
                      <span className="font-medium">{item.assignee}:</span> {item.text}
                    </p>
                    {item.dueDate && (
                      <p className="text-xs text-dark-500 mt-1">
                        Due: {new Date(item.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  {item.priority === 'high' && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded">
                      High
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FormattedOutput;
