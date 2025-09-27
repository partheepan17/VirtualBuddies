import axios from 'axios';
import toast from 'react-hot-toast';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Create axios instance
export const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      delete api.defaults.headers.common['Authorization'];
      
      // Redirect to login if not already there
      if (window.location.pathname !== '/auth') {
        window.location.href = '/auth';
      }
      
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    }
    
    return Promise.reject(error);
  }
);

// API utility functions
export const apiUtils = {
  // Auth endpoints
  auth: {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
  },
  
  // Profile endpoints
  profile: {
    get: () => api.get('/profile/me'),
    update: (data) => api.put('/profile/me', data),
  },
  
  // Match endpoints
  matches: {
    discover: () => api.get('/matches/discover'),
    action: (targetUserId, action) => api.post('/matches/action', {
      target_user_id: targetUserId,
      action: action
    }),
    getMyMatches: () => api.get('/matches/my-matches'),
  },
  
  // Chat endpoints (to be implemented later)
  chat: {
    // getMessages: (matchId) => api.get(`/chat/${matchId}/messages`),
    // sendMessage: (matchId, message) => api.post(`/chat/${matchId}/messages`, { message }),
  },

  // Virtual Buddy endpoints
  buddy: {
    initiateChat: (targetUserId) => api.post('/buddy/chat', {
      target_user_id: targetUserId,
      action: 'buddy_chat'
    }),
    getConversation: (conversationId) => api.get(`/buddy/conversation/${conversationId}`),
    getMyConversations: () => api.get('/buddy/conversations'),
    getAdvice: (situation) => api.post('/buddy/advice', { situation }),
    getConversationStarters: (matchUserId) => api.post('/buddy/conversation-starters', {
      match_user_id: matchUserId
    }),
    makeDecision: (conversationId, decision) => api.post(`/buddy/decision/${conversationId}`, null, {
      params: { action: decision }
    })
  }
};

export default api;