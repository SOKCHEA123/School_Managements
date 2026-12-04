import axios from 'axios';
export * from './api';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchDocumentRecord = async (payload) => {
  const response = await apiClient.post('/documents/preview-data', payload);
  return response.data?.data || response.data || {};
};

export const logDocumentPrint = async (logPayload) => {
  const response = await apiClient.post('/documents/print-logs', logPayload);
  return response.data;
};