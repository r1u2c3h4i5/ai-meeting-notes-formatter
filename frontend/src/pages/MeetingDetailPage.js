import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { meetingService } from '../services/meetingService';
import { actionService } from '../services/actionService';
import FormattedOutput from '../components/meeting/FormattedOutput';
import Button from '../components/common/Button';

const MeetingDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [actionItems, setActionItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [shareUrl, setShareUrl] = useState(null);

  useEffect(() => {
    fetchMeeting();
  }, [id]);

  const fetchMeeting = async () => {
    setLoading(true);
    try {
      const response = await meetingService.getMeeting(id);
      setMeeting(response.data.meeting);
      setActionItems(response.data.actionItems);

      if (response.data.meeting.shareLink?.enabled) {
        setShareUrl(`${window.location.origin}/share/${response.data.meeting.shareLink.slug}`);
      }
    } catch (error) {
      toast.error('Failed to load meeting');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      const response = await meetingService.createShareLink(id);
      const url = `${window.location.origin}/share/${response.data.shareUrl.split('/').pop()}`;
      setShareUrl(url);
      await navigator.clipboard.writeText(url);
      toast.success('Share link copied to clipboard!');
    } catch (error) {
      toast.error('Failed to create share link');
    }
  };

  const handleDisableShare = async () => {
    try {
      await meetingService.disableShareLink(id);
      setShareUrl(null);
      toast.success('Share link disabled');
    } catch (error) {
      toast.error('Failed to disable share link');
    }
  };

  const handleToggleActionStatus = async (actionId, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    try {
      await actionService.updateStatus(actionId, newStatus);
      setActionItems(actionItems.map(item =>
        item._id === actionId ? { ...item, status: newStatus } : item
      ));
      toast.success(newStatus === 'completed' ? 'Task completed!' : 'Task reopened');
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this meeting?')) return;

    try {
      await meetingService.deleteMeeting(id);
      toast.success('Meeting deleted');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to delete meeting');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="bg-white rounded-xl border border-dark-200 p-6">
          <div className="shimmer h-8 w-2/3 rounded mb-4"></div>
          <div className="shimmer h-4 w-1/3 rounded mb-8"></div>
          <div className="shimmer h-64 w-full rounded"></div>
        </div>
      </div>
    );
  }

  if (!meeting) return null;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back button */}
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-2 text-dark-500 hover:text-dark-700 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Dashboard
      </Link>

      {/* Meeting Header */}
      <div className="bg-white rounded-xl border border-dark-200 p-6">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-dark-900">{meeting.title}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-dark-500">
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
              {meeting.parsed?.attendees?.length > 0 && (
                <span>{meeting.parsed.attendees.length} attendees</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="small"
              onClick={handleShare}
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
              }
            >
              Share
            </Button>
            <Button
              variant="ghost"
              size="small"
              onClick={handleDelete}
              className="text-red-600 hover:bg-red-50"
              icon={
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              }
            >
              Delete
            </Button>
          </div>
        </div>

        {/* Share URL */}
        {shareUrl && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-green-800 mb-1">Share Link Active</p>
                <p className="text-sm text-green-600 truncate">{shareUrl}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => {
                    navigator.clipboard.writeText(shareUrl);
                    toast.success('Link copied!');
                  }}
                >
                  Copy
                </Button>
                <Button
                  variant="ghost"
                  size="small"
                  onClick={handleDisableShare}
                  className="text-red-600"
                >
                  Disable
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Formatted Output */}
      <FormattedOutput
        meeting={meeting}
        actionItems={actionItems}
        onShare={handleShare}
      />

      {/* Action Items with toggle */}
      {actionItems.length > 0 && (
        <div className="bg-white rounded-xl border border-dark-200 p-6">
          <h2 className="text-lg font-semibold text-dark-900 mb-4 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
              <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </span>
            Action Items
          </h2>

          <div className="space-y-3">
            {actionItems.map((item) => (
              <div
                key={item._id}
                className={`flex items-start gap-3 p-4 rounded-lg border ${
                  item.status === 'completed'
                    ? 'bg-dark-50 border-dark-100'
                    : 'bg-white border-dark-200'
                }`}
              >
                <button
                  onClick={() => handleToggleActionStatus(item._id, item.status)}
                  className={`w-6 h-6 rounded-lg border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                    item.status === 'completed'
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'border-dark-300 hover:border-primary-500'
                  }`}
                >
                  {item.status === 'completed' && (
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>

                <div className="flex-1">
                  <p className={`font-medium ${
                    item.status === 'completed' ? 'text-dark-500 line-through' : 'text-dark-900'
                  }`}>
                    <span className="text-primary-600">{item.assignee}:</span> {item.text}
                  </p>
                  {item.dueDate && (
                    <p className="text-sm text-dark-500 mt-1">
                      Due: {new Date(item.dueDate).toLocaleDateString()}
                    </p>
                  )}
                </div>

                {item.priority && item.priority !== 'medium' && (
                  <span className={`text-xs px-2 py-1 rounded font-medium ${
                    item.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {item.priority}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Raw Notes */}
      <details className="bg-white rounded-xl border border-dark-200 p-6">
        <summary className="cursor-pointer text-sm font-medium text-dark-600 hover:text-dark-900">
          View Original Notes
        </summary>
        <pre className="mt-4 p-4 bg-dark-50 rounded-lg text-sm text-dark-700 whitespace-pre-wrap overflow-x-auto">
          {meeting.rawNotes}
        </pre>
      </details>
    </div>
  );
};

export default MeetingDetailPage;
