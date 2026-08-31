import axios from 'axios';

// Single Centralized Axios Instance for EventPulse AI
const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ? import.meta.env.VITE_API_URL : '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request Interceptor to automatically attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('eventpulse_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for centralized error extraction
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);

// ==========================================
// 1. AUTHENTICATION & PROFILE API CALLS
// ==========================================
export const registerUser = async (userData) => {
  const response = await apiClient.post('/auth/register', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await apiClient.post('/auth/login', credentials);
  return response.data;
};

export const getMe = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

export const updateUserProfile = async (profileData) => {
  const response = await apiClient.put('/auth/profile', profileData);
  return response.data;
};

// ==========================================
// 2. EVENTS API CALLS
// ==========================================
export const fetchEvents = async (params = {}) => {
  const response = await apiClient.get('/events', { params });
  return response.data;
};

export const fetchEventById = async (eventId) => {
  const response = await apiClient.get(`/events/${eventId}`);
  return response.data;
};

export const createEvent = async (eventData) => {
  const response = await apiClient.post('/events', eventData);
  return response.data;
};

export const updateEvent = async (eventId, eventData) => {
  const response = await apiClient.put(`/events/${eventId}`, eventData);
  return response.data;
};

export const deleteEvent = async (eventId) => {
  const response = await apiClient.delete(`/events/${eventId}`);
  return response.data;
};

// ==========================================
// 3. SESSIONS & SCHEDULE API CALLS
// ==========================================
export const fetchSessionsByEvent = async (eventId) => {
  const response = await apiClient.get(`/sessions/event/${eventId}`);
  return response.data;
};

export const fetchSpeakerSessions = async () => {
  const response = await apiClient.get('/sessions/my-sessions');
  return response.data;
};

export const createSession = async (sessionData) => {
  const response = await apiClient.post('/sessions', sessionData);
  return response.data;
};

export const updateSessionResources = async (sessionId, updateData) => {
  const response = await apiClient.put(`/sessions/${sessionId}`, updateData);
  return response.data;
};

export const deleteSession = async (sessionId) => {
  const response = await apiClient.delete(`/sessions/${sessionId}`);
  return response.data;
};

export const fetchSessionAttendees = async (sessionId) => {
  const response = await apiClient.get(`/registrations/session/${sessionId}/attendees`);
  return response.data;
};

// ==========================================
// 4. REGISTRATIONS & DIGITAL PASSES (QR)
// ==========================================
export const registerForEvent = async (eventId) => {
  const response = await apiClient.post('/registrations/register', { eventId });
  return response.data;
};

export const fetchMyPasses = async () => {
  const response = await apiClient.get('/registrations/my-passes');
  return response.data;
};

export const fetchAllRegistrations = async () => {
  const response = await apiClient.get('/registrations/all');
  return response.data;
};

export const fetchRegistrationRequests = async () => {
  const response = await apiClient.get('/registrations/requests');
  return response.data;
};

export const updateRegistrationStatus = async (registrationId, status) => {
  const response = await apiClient.put(`/registrations/requests/${registrationId}/status`, { status });
  return response.data;
};

export const verifyAndCheckInPass = async ({ passCode, eventId = null, sessionId = null }) => {
  const response = await apiClient.post('/registrations/verify-checkin', {
    passCode,
    eventId,
    sessionId,
  });
  return response.data;
};

// ==========================================
// 5. SPEAKER APPROVAL & DIRECTORY API CALLS
// ==========================================
export const fetchSpeakerRequests = async () => {
  const response = await apiClient.get('/speakers/requests');
  return response.data;
};

export const updateSpeakerStatus = async (speakerId, status) => {
  const response = await apiClient.put(`/speakers/requests/${speakerId}/status`, { status });
  return response.data;
};

export const fetchApprovedSpeakers = async () => {
  const response = await apiClient.get('/speakers/approved');
  return response.data;
};

// ==========================================
// 6. ATTENDANCE & REAL-TIME ANALYTICS API CALLS
// ==========================================
export const fetchAttendanceStats = async (params = {}) => {
  const response = await apiClient.get('/attendance/stats', { params });
  return response.data;
};

// ==========================================
// 7. FEEDBACK & SENTIMENT API CALLS
// ==========================================
export const submitFeedback = async (feedbackData) => {
  const response = await apiClient.post('/feedback', feedbackData);
  return response.data;
};

export const fetchEventFeedback = async (eventId) => {
  const response = await apiClient.get(`/feedback/event/${eventId}`);
  return response.data;
};

// ==========================================
// 8. AI ASSISTANT, RECOMMENDATIONS & INSIGHTS
// ==========================================
export const askAiAssistant = async (question, eventId = null, history = []) => {
  const response = await apiClient.post('/ai/chat', { question, eventId, history });
  return response.data;
};

export const sendAiChatMessage = askAiAssistant;

export const fetchAiRecommendations = async (interests = [], bio = '') => {
  const response = await apiClient.post('/ai/recommendations', { interests, bio });
  return response.data;
};

export const fetchAiFeedbackAnalytics = async (eventId = null) => {
  const response = await apiClient.get('/ai/feedback-analytics', {
    params: eventId ? { eventId } : {},
  });
  return response.data;
};

// ==========================================
// 9. SYSTEM UTILITIES
// ==========================================
export const resetSeedData = async () => {
  const response = await apiClient.post('/seed/reset');
  return response.data;
};

export const fetchHealthCheck = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

export default {
  registerUser,
  loginUser,
  getMe,
  updateUserProfile,
  fetchEvents,
  fetchEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  fetchSessionsByEvent,
  fetchSpeakerSessions,
  createSession,
  updateSessionResources,
  deleteSession,
  fetchSessionAttendees,
  registerForEvent,
  fetchMyPasses,
  verifyAndCheckInPass,
  fetchSpeakerRequests,
  updateSpeakerStatus,
  fetchApprovedSpeakers,
  fetchAttendanceStats,
  submitFeedback,
  fetchEventFeedback,
  askAiAssistant,
  fetchAiRecommendations,
  fetchAiFeedbackAnalytics,
  resetSeedData,
  fetchHealthCheck,
};
