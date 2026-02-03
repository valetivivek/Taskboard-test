import axios from 'axios';

// In production (Vercel), API is on the same domain
// In development, use VITE_API_URL environment variable
const baseURL = import.meta.env.VITE_API_URL || '';

const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add response interceptor for better error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Handle session expiry
        if (error.response?.status === 401) {
            // Only redirect if not already on auth pages
            const isAuthPage = window.location.pathname === '/login' || 
                              window.location.pathname === '/register';
            if (!isAuthPage && !error.config.url.includes('/api/auth/me')) {
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export default api;
