import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor to handle token refresh
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
              const response = await axios.post(`${API_URL}/api/auth/refresh`, {
                refreshToken,
              });

              const { accessToken } = response.data;
              localStorage.setItem('accessToken', accessToken);

              // Retry the original request
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return this.api(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, logout user
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async register(userData: {
    email: string;
    password: string;
    name: string;
    role?: 'ADMIN' | 'STUDENT';
  }) {
    const response = await this.api.post('/api/auth/register', userData);
    return response.data;
  }

  async login(credentials: { email: string; password: string }) {
    const response = await this.api.post('/api/auth/login', credentials);
    return response.data;
  }

  async logout(refreshToken: string) {
    const response = await this.api.post('/api/auth/logout', { refreshToken });
    return response.data;
  }

  async logoutAll() {
    const response = await this.api.post('/api/auth/logout-all');
    return response.data;
  }

  // Subject endpoints
  async getSubjects() {
    const response = await this.api.get('/api/subjects');
    return response.data;
  }

  async getSubjectById(id: number) {
    const response = await this.api.get(`/api/subjects/${id}`);
    return response.data;
  }

  async createSubject(subjectData: { title: string; description?: string }) {
    const response = await this.api.post('/api/subjects', subjectData);
    return response.data;
  }

  async enrollInSubject(subjectId: number) {
    const response = await this.api.post(`/api/subjects/${subjectId}/enroll`);
    return response.data;
  }

  async getUserEnrollments() {
    const response = await this.api.get('/api/subjects/enrollments');
    return response.data;
  }

  // Section endpoints
  async getSectionsBySubject(subjectId: number) {
    const response = await this.api.get(`/api/sections/subject/${subjectId}`);
    return response.data;
  }

  async getSectionById(id: number) {
    const response = await this.api.get(`/api/sections/${id}`);
    return response.data;
  }

  async createSection(sectionData: { title: string; subjectId: number }) {
    const response = await this.api.post('/api/sections', sectionData);
    return response.data;
  }

  // Video endpoints
  async getVideosBySection(sectionId: number) {
    const response = await this.api.get(`/api/videos/section/${sectionId}`);
    return response.data;
  }

  async getVideoById(id: number) {
    const response = await this.api.get(`/api/videos/${id}`);
    return response.data;
  }

  async accessVideo(videoId: number) {
    const response = await this.api.post(`/api/videos/${videoId}/access`);
    return response.data;
  }

  async createVideo(videoData: {
    title: string;
    url: string;
    duration: number;
    sectionId: number;
    order?: number;
  }) {
    const response = await this.api.post('/api/videos', videoData);
    return response.data;
  }

  // Progress endpoints
  async markVideoCompleted(videoId: number) {
    const response = await this.api.post(`/api/progress/videos/${videoId}/complete`);
    return response.data;
  }

  async getUserProgress(subjectId?: number) {
    const params = subjectId ? { subjectId } : {};
    const response = await this.api.get('/api/progress', { params });
    return response.data;
  }

  async getSubjectProgress(subjectId: number) {
    const response = await this.api.get(`/api/progress/subject/${subjectId}`);
    return response.data;
  }

  async resetVideoProgress(videoId: number) {
    const response = await this.api.delete(`/api/progress/videos/${videoId}`);
    return response.data;
  }

  async resetSubjectProgress(subjectId: number) {
    const response = await this.api.delete(`/api/progress/subject/${subjectId}`);
    return response.data;
  }

  // Health check
  async healthCheck() {
    const response = await this.api.get('/api/health');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
