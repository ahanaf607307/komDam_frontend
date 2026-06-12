import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

// Access the environment variable or default to localhost:8000
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
const API_URL = process.env.NEXT_PUBLIC_API_URL || `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Crucial for sending/receiving HttpOnly cookies (refresh/access tokens)
  headers: {
    "Content-Type": "application/json",
  },
});

// Flag to prevent multiple concurrent token refresh requests
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: any) => void;
}> = [];

// Helper to resolve/reject queued requests once token is refreshed
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach access token from localStorage to headers
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // If sending FormData, remove the Content-Type header so axios
    // automatically sets multipart/form-data with the correct boundary.
    // Without this, the default "application/json" header breaks multer file uploads.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Seamless silent token refreshing on 401
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // Check if error is 401 (Unauthorized) and we haven't already retried this request
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // Avoid infinite refresh loops if the refresh endpoint itself returns 401
      if (originalRequest.url === "/auth/refresh-token" || originalRequest.url === "/auth/login") {
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
        }
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // Queue this request and wait for the active refresh to complete
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              resolve(api(originalRequest));
            },
            reject: (err) => {
              reject(err);
            },
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Call the refresh-token endpoint (sends credentials/cookies automatically)
        const response = await api.post("/auth/refresh-token");
        const { accessToken } = response.data.data;
        
        if (typeof window !== "undefined") {
          localStorage.setItem("accessToken", accessToken);
        }

        processQueue(null, accessToken);
        isRefreshing = false;

        // Retry the original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        isRefreshing = false;
        
        // Refresh token is expired or invalid - clear local storage and redirect to login
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
          window.dispatchEvent(new Event("auth-expired"));
          
          // Only redirect to login if we aren't already on the login or public landing page
          if (!window.location.pathname.startsWith("/auth/") && window.location.pathname !== "/") {
            window.location.href = `/auth/login?redirect=${encodeURIComponent(window.location.pathname)}`;
          }
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
