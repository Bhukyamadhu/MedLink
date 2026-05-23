import axios from 'axios';
import toast from 'react-hot-toast';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost/MedLink/medlink-backend/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('medlink_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'Something went wrong. Please try again.';
    if (error.response?.status === 401) {
      localStorage.removeItem('medlink_token');
      localStorage.removeItem('medlink_hospital');
      sessionStorage.clear();
      window.dispatchEvent(new Event('medlink:unauthorized'));
    } else {
      toast.error(message);
    }
    return Promise.reject(new Error(message));
  },
);

export default api;

export const requestApi = {
  list: () => api.get('/requests/list.php'),
  stats: () => api.get('/requests/status.php'),
  create: (payload) => api.post('/requests/create.php', payload),
  respond: (payload) => api.post('/requests/respond.php', payload),
  updateStatus: (payload) => api.post('/requests/status.php', payload),
};

export const hospitalApi = {
  list: () => api.get('/hospitals/list.php'),
};

export const notificationApi = {
  list: () => api.get('/notifications/list.php'),
  markRead: (payload = {}) => api.post('/notifications/mark-read.php', payload),
};

export const chatApi = {
  list: (requestId) => api.get(`/chat/list.php?request_id=${requestId}`),
  send: (payload) => api.post('/chat/send.php', payload),
};

export const profileApi = {
  get: () => api.get('/profile/get.php'),
  update: (payload) => api.post('/profile/update.php', payload),
  uploadImage: (payload) => api.post('/profile/upload-image.php', payload),
  changePassword: (payload) => api.post('/profile/change-password.php', payload),
};

export const directMessageApi = {
  list: (hospitalId) => api.get(`/messages/get_messages.php?hospital_id=${hospitalId}`),
  send: (payload) => api.post('/messages/send_message.php', payload),
};
