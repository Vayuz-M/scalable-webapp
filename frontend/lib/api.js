import axios from 'axios';

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL
});

API.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// An expired or invalid session: sign in again (a failed login is a 400)
API.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && typeof window !== 'undefined') {
    localStorage.removeItem('token');
    window.location.href = '/';
  }
  return Promise.reject(error);
});

export function errorMessage(error, fallback) {
  const data = error.response?.data;
  return data?.msg || data?.errors?.[0]?.msg || fallback;
}

export default API;
