import axios, { AxiosError, AxiosResponse } from 'axios';

const API_BASE_URL = '/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

interface APIError {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<APIError>) => {
    const errorResponse = error.response;
    if (errorResponse) {
      const apiError = errorResponse.data;
      if (apiError?.error) {
        console.error(`[API Error] ${apiError.error.code}: ${apiError.error.message}`, apiError.error.details);
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;