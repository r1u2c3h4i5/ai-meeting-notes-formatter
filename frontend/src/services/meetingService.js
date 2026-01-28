import api from './api';

export const meetingService = {
  processNotes: (rawNotes, meetingType) => {
    return api.post('/meetings/process', { rawNotes, meetingType });
  },

  getMeetings: (params = {}) => {
    return api.get('/meetings', { params });
  },

  getMeeting: (id) => {
    return api.get(`/meetings/${id}`);
  },

  deleteMeeting: (id) => {
    return api.delete(`/meetings/${id}`);
  },

  toggleFavorite: (id) => {
    return api.patch(`/meetings/${id}/favorite`);
  },

  createShareLink: (id, expiresInDays = 7) => {
    return api.post(`/meetings/${id}/share`, { expiresInDays });
  },

  disableShareLink: (id) => {
    return api.delete(`/meetings/${id}/share`);
  },

  getSharedMeeting: (slug) => {
    return api.get(`/share/${slug}`);
  },
};
