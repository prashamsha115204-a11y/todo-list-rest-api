import axios from 'axios';

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
    timeout: 15000
});

let accessToken = null;
export function setAccessToken(token) {
    accessToken = token;
}

// Automatically attach JWT to API requests
apiClient.interceptors.request.use(
    (config) => {
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle expired or invalid sessions
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (
            error.response?.status === 401 &&
            accessToken &&
            !error.config?.url?.startsWith('/auth/')
        ) {
            window.dispatchEvent(new Event('session-expired'));
        }

        return Promise.reject(error);
    }
);

// Provide descriptive error messages
export function getError(error, fallback) {
    return (
        error.response?.data?.message ||
        error.response?.data?.error ||
        (!error.response
            ? 'Cannot connect to the server. Please try again.'
            : fallback)
    );
}

export default apiClient;
