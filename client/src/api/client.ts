import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

// Pass through response; callers access the { data, meta } envelope directly
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message: string =
      error.response?.data?.error?.message ?? error.message ?? 'Unknown error';
    return Promise.reject(new Error(message));
  },
);

export default apiClient;
