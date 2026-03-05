
import axios from 'axios';

const shelfmerchApi = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add Auth header
shelfmerchApi.interceptors.request.use((config) => {
  if (!import.meta.env.VITE_API_TOKEN) {
    console.error('VITE_API_TOKEN is not set in environment variables');
  }
  config.headers['Authorization'] = `Bearer ${import.meta.env.VITE_API_TOKEN}`;
  config.headers['Content-Type'] = 'application/json';
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default shelfmerchApi;