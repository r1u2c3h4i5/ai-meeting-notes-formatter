import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { meetingService } from '../services/meetingService';
import { useAuth } from '../context/AuthContext';
import MeetingTypeSelector from '../components/meeting/MeetingTypeSelector';
import NoteInput from '../components/meeting/NoteInput';
import FormattedOutput from '../components/meeting/FormattedOutput';
import Button from '../components/common/Button';

const ProcessPage = () => {
  const [rawNotes, setRawNotes] = useState('');
  const [meetingType, setMeetingType] = useState('general');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const handleProcess = async () => {
    if (!rawNotes.trim()) {
      toast.error('Please enter your meeting notes');
      return;
    }

    if (rawNotes.trim().length < 20) {
      toast.error('Please add more details for better results');
      return;
    }

    setLoading(true);
    try {
      const response = await meetingService.processNotes(rawNotes, meetingType);
      setResult(response.data);

      // Update user's processing count
      if (response.data.processingsLeft !== 'unlimited') {
        updateUser({
          plan: {
            ...user.plan,
            processingsLeft: response.data.processingsLeft
          }
        });
      }

      toast.success('Notes formatted successfully!');
    } catch (error) {
      if (error.error?.includes('limit reached')) {
        toast.error('Daily limit reached. Try again tomorrow or upgrade to Pro.');
      } else {
        toast.error(error.error || 'Failed to process notes');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setRawNotes('');
    setResult(null);
    setMeetingType('general');
  };

  const handleShare = async () => {
    if (!result?.meeting?.id) return;

    try {
      const response = await meetingService.createShareLink(result.meeting.id);
      const shareUrl = `${window.location.origin}/share/${response.data.shareUrl.split('/').pop()}`;

      await navigator.clipboard.writeText(shareUrl);
      toast.success('Share link copied to clipboard!');
    } catch (error) {
      toast.error('Failed to create share link');
    }
  };

  const handleViewInDashboard = () => {
    if (result?.meeting?.id) {
      navigate(`/meeting/${result.meeting.id}`);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Format Meeting Notes</h1>
          <p className="text-dark-500 mt-1">
            Paste your messy notes and let AI structure them for you
          </p>
        </div>

        {user?.plan?.type === 'free' && (
          <div className="flex items-center gap-2 px-4 py-2 bg-primary-50 rounded-xl">
            <span className="text-sm text-primary-700">
              <span className="font-semibold">{user.plan.processingsLeft}</span> processings left today
            </span>
          </div>
        )}
      </div>

      {/* Input Section */}
      {!result && (
        <div className="bg-white rounded-2xl border border-dark-200 p-6 sm:p-8 space-y-6 card-shadow">
          {/* Meeting Type */}
          <MeetingTypeSelector value={meetingType} onChange={setMeetingType} />

          {/* Notes Input */}
          <NoteInput value={rawNotes} onChange={setRawNotes} />

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button
              variant="primary"
              size="large"
              onClick={handleProcess}
              loading={loading}
              disabled={!rawNotes.trim() || loading}
              className="flex-1 sm:flex-none"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              }
            >
              Format Notes
            </Button>

            <Button
              variant="ghost"
              size="large"
              onClick={handleClear}
              disabled={!rawNotes.trim() && meetingType === 'general'}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      {/* Result Section */}
      {result && (
        <div className="space-y-6">
          {/* Success Banner */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-green-800">Notes formatted successfully!</p>
                <p className="text-sm text-green-600">
                  {result.actionItems?.length || 0} action items extracted
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="small"
                onClick={handleViewInDashboard}
              >
                View Details
              </Button>
              <Button
                variant="secondary"
                size="small"
                onClick={handleClear}
              >
                Format Another
              </Button>
            </div>
          </div>

          {/* Formatted Output */}
          <FormattedOutput
            meeting={result.meeting}
            actionItems={result.actionItems}
            onShare={handleShare}
          />
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="fixed inset-0 bg-dark-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 shadow-2xl flex flex-col items-center gap-4 max-w-sm mx-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-primary-200 border-t-primary-600 animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div className="text-center">
              <p className="font-semibold text-dark-900">Processing your notes...</p>
              <p className="text-sm text-dark-500 mt-1">AI is extracting key information</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProcessPage;
