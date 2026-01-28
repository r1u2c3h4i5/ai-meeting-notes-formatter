import api from './api';

export const actionService = {
  getActionItems: (params = {}) => {
    return api.get('/actions', { params });
  },

  getOverdueItems: () => {
    return api.get('/actions/overdue');
  },

  getActionsByMeeting: (meetingId) => {
    return api.get(`/actions/meeting/${meetingId}`);
  },

  updateStatus: (id, status) => {
    return api.patch(`/actions/${id}/status`, { status });
  },

  updateActionItem: (id, data) => {
    return api.put(`/actions/${id}`, data);
  },

  deleteActionItem: (id) => {
    return api.delete(`/actions/${id}`);
  },
};
