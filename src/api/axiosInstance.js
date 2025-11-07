// In your axios instance setup (api/axiosInstance.js)
import axios from 'axios';

const axiosInstance = axios.create({
  // baseURL: 'http://10.2.8.12:7000/api',
  
  baseURL: 'http://localhost:5000/api',
});

// Add request interceptor to include the token
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // or wherever you store your token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;