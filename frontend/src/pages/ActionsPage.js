import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { actionService } from '../services/actionService';
import Button from '../components/common/Button';

const ActionsPage = () => {
  const [actionItems, setActionItems] = useState([]);
  const [stats, setStats] = useState({ pending: 0, completed: 0, overdue: 0 });
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchActionItems();
  }, [filter]);

  const fetchActionItems = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter !== 'all') params.status = filter;

      const response = await actionService.getActionItems(params);
      setActionItems(response.data.actionItems);
      setStats(response.data.stats);
    } catch (error) {
      toast.error('Failed to load action items');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';

    try {
      await actionService.updateStatus(id, newStatus);
      setActionItems(actionItems.map(item =>
        item._id === id ? { ...item, status: newStatus } : item
      ));

      // Update stats
      if (newStatus === 'completed') {
        setStats(prev => ({
          ...prev,
          completed: prev.completed + 1,
          [currentStatus]: prev[currentStatus] - 1
        }));
      } else {
        setStats(prev => ({
          ...prev,
          pending: prev.pending + 1,
          completed: prev.completed - 1
        }));
      }

      toast.success(newStatus === 'completed' ? 'Task completed!' : 'Task reopened');
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this action item?')) return;

    try {
      await actionService.deleteActionItem(id);
      const item = actionItems.find(a => a._id === id);
      setActionItems(actionItems.filter(a => a._id !== id));
      setStats(prev => ({
        ...prev,
        [item.status]: prev[item.status] - 1
      }));
      toast.success('Action item deleted');
    } catch (error) {
      toast.error('Failed to delete action item');
    }
  };

  const filters = [
    { id: 'all', label: 'All', count: stats.pending + stats.completed + stats.overdue },
    { id: 'pending', label: 'Pending', count: stats.pending },
    { id: 'overdue', label: 'Overdue', count: stats.overdue },
    { id: 'completed', label: 'Completed', count: stats.completed },
  ];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-dark-100 text-dark-600 border-dark-200';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-dark-900">Action Items</h1>
          <p className="text-dark-500 mt-1">
            Track and manage all your meeting action items
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-dark-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-900">{stats.pending + stats.completed + stats.overdue}</p>
              <p className="text-xs text-dark-500">Total Tasks</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-dark-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-900">{stats.pending}</p>
              <p className="text-xs text-dark-500">Pending</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-dark-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-900">{stats.overdue}</p>
              <p className="text-xs text-dark-500">Overdue</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-dark-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-dark-900">{stats.completed}</p>
              <p className="text-xs text-dark-500">Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-2 ${
              filter === f.id
                ? 'bg-primary-600 text-white'
                : 'bg-white text-dark-600 border border-dark-200 hover:border-primary-300'
            }`}
          >
            {f.label}
            <span className={`px-1.5 py-0.5 rounded text-xs ${
              filter === f.id ? 'bg-primary-500' : 'bg-dark-100'
            }`}>
              {f.count}
            </span>
          </button>
        ))}
      </div>

      {/* Action Items List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-dark-200 p-4">
              <div className="flex items-center gap-4">
                <div className="shimmer w-6 h-6 rounded"></div>
                <div className="flex-1">
                  <div className="shimmer h-5 w-3/4 rounded mb-2"></div>
                  <div className="shimmer h-4 w-1/2 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : actionItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dark-200 p-12 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-dark-900 mb-2">No action items</h3>
          <p className="text-dark-500 mb-6">
            {filter === 'all'
              ? 'Action items from your meetings will appear here'
              : `No ${filter} tasks found`}
          </p>
          <Link to="/process">
            <Button variant="primary">Format a Meeting</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {actionItems.map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-xl border p-4 transition-all ${
                item.status === 'completed'
                  ? 'border-dark-100 bg-dark-50'
                  : item.status === 'overdue'
                  ? 'border-red-200 bg-red-50'
                  : 'border-dark-200 hover:border-primary-300 hover:shadow-sm'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Checkbox */}
                <button
                  onClick={() => handleToggleStatus(item._id, item.status)}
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

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`font-medium ${
                        item.status === 'completed' ? 'text-dark-500 line-through' : 'text-dark-900'
                      }`}>
                        {item.text}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="inline-flex items-center gap-1 text-sm text-dark-600">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          {item.assignee}
                        </span>

                        {item.dueDate && (
                          <span className={`inline-flex items-center gap-1 text-sm ${
                            item.status === 'overdue' ? 'text-red-600' : 'text-dark-500'
                          }`}>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {new Date(item.dueDate).toLocaleDateString()}
                          </span>
                        )}

                        {item.priority && (
                          <span className={`text-xs px-2 py-0.5 rounded border ${getPriorityColor(item.priority)}`}>
                            {item.priority}
                          </span>
                        )}

                        {item.meetingId && (
                          <Link
                            to={`/meeting/${item.meetingId._id || item.meetingId}`}
                            className="text-sm text-primary-600 hover:text-primary-700"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {item.meetingId.title || 'View Meeting'}
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-dark-400 hover:text-red-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActionsPage;
