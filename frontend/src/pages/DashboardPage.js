import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { meetingService } from '../services/meetingService';
import Button from '../components/common/Button';

const meetingTypeIcons = {
  standup: '🧍',
  planning: '📋',
  '1on1': '👥',
  client: '🤝',
  brainstorm: '💡',
  retrospective: '🔄',
  general: '📝',
};

const DashboardPage = () => {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const navigate = useNavigate();

  useEffect(() => {
    fetchMeetings();
  }, [filter]);

  const fetchMeetings = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (filter === 'favorites') params.favorite = 'true';
      else if (filter !== 'all') params.type = filter;

      const response = await meetingService.getMeetings(params);
      setMeetings(response.data.meetings);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to load meetings');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (id, e) => {
    e.stopPropagation();
    try {
      const response = await meetingService.toggleFavorite(id);
      setMeetings(meetings.map(m =>
        m._id === id ? { ...m, isFavorite: response.data.isFavorite } : m
      ));
      toast.success(response.data.isFavorite ? 'Added to favorites' : 'Removed from favorites');
    } catch (error) {
      toast.error('Failed to update favorite');
    }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this meeting?')) return;

    try {
      await meetingService.deleteMeeting(id);
      setMeetings(meetings.filter(m => m._id !== id));
      toast.success('Meeting deleted');
    } catch (error) {
      toast.error('Failed to delete meeting');
    }
  };

  const filters = [
    { id: 'all', label: 'All Meetings' },
    { id: 'favorites', label: 'Favorites' },
    { id: 'standup', label: 'Standups' },
    { id: 'planning', label: 'Planning' },
    { id: 'client', label: 'Client Calls' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">My Meetings</h1>
          <p className="text-dark-500 mt-1">
            {pagination.total} meeting{pagination.total !== 1 ? 's' : ''} saved
          </p>
        </div>

        <Link to="/process">
          <Button
            variant="primary"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            New Meeting
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === f.id
                ? 'bg-primary-600 text-white'
                : 'bg-white text-dark-600 border border-dark-200 hover:border-primary-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Meetings List */}
      {loading ? (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-dark-200 p-6">
              <div className="shimmer h-6 w-2/3 rounded mb-3"></div>
              <div className="shimmer h-4 w-1/2 rounded mb-2"></div>
              <div className="shimmer h-4 w-1/3 rounded"></div>
            </div>
          ))}
        </div>
      ) : meetings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dark-200 p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-dark-900 mb-2">No meetings yet</h3>
          <p className="text-dark-500 mb-6">
            {filter === 'all'
              ? 'Start by formatting your first meeting notes'
              : `No ${filter === 'favorites' ? 'favorite meetings' : filter + ' meetings'} found`}
          </p>
          <Link to="/process">
            <Button variant="primary">Format Your First Meeting</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {meetings.map((meeting) => (
            <div
              key={meeting._id}
              onClick={() => navigate(`/meeting/${meeting._id}`)}
              className="bg-white rounded-xl border border-dark-200 p-6 hover:border-primary-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* Type Icon */}
                  <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-2xl flex-shrink-0">
                    {meetingTypeIcons[meeting.type] || '📝'}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-dark-900 truncate">
                        {meeting.title}
                      </h3>
                      {meeting.isFavorite && (
                        <span className="text-yellow-500">⭐</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-sm text-dark-500">
                      <span className="inline-flex items-center gap-1 bg-dark-100 px-2 py-0.5 rounded text-xs font-medium">
                        {meeting.type}
                      </span>
                      <span>•</span>
                      <span>
                        {new Date(meeting.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                      {meeting.parsed?.attendees?.length > 0 && (
                        <>
                          <span>•</span>
                          <span>{meeting.parsed.attendees.length} attendees</span>
                        </>
                      )}
                    </div>

                    {/* Summary preview */}
                    {meeting.parsed?.summary && (
                      <p className="mt-2 text-sm text-dark-600 line-clamp-2">
                        {meeting.parsed.summary}
                      </p>
                    )}

                    {/* Tags */}
                    {meeting.tags && meeting.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {meeting.tags.slice(0, 3).map((tag, i) => (
                          <span
                            key={i}
                            className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                        {meeting.tags.length > 3 && (
                          <span className="text-xs text-dark-500">
                            +{meeting.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => handleToggleFavorite(meeting._id, e)}
                    className="p-2 rounded-lg hover:bg-dark-100 transition-colors"
                    title={meeting.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <svg
                      className={`w-5 h-5 ${meeting.isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-dark-400'}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => handleDelete(meeting._id, e)}
                    className="p-2 rounded-lg hover:bg-red-50 text-dark-400 hover:text-red-600 transition-colors"
                    title="Delete meeting"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex justify-center gap-2 pt-4">
          <Button
            variant="secondary"
            size="small"
            disabled={pagination.page === 1}
            onClick={() => fetchMeetings(pagination.page - 1)}
          >
            Previous
          </Button>
          <span className="px-4 py-2 text-sm text-dark-600">
            Page {pagination.page} of {pagination.pages}
          </span>
          <Button
            variant="secondary"
            size="small"
            disabled={pagination.page === pagination.pages}
            onClick={() => fetchMeetings(pagination.page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
