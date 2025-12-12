import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

// Axios 인스턴스 생성
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터: 토큰 추가
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 응답 인터셉터: 에러 처리
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('isLoggedIn');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (email: string, password: string, name: string) =>
    api.post('/auth/register', { email, password, name }),
  
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.access_token) {
      localStorage.setItem('access_token', response.data.access_token);
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userEmail', email);
      
      // 사용자 정보 가져오기
      try {
        const userResponse = await authAPI.getCurrentUser();
        const user = userResponse.data;
        localStorage.setItem('userName', user.name || email);
        localStorage.setItem('userId', user.id.toString());
      } catch (error) {
        console.error('사용자 정보 가져오기 실패:', error);
        // 사용자 정보 가져오기 실패해도 로그인은 유지
        localStorage.setItem('userName', email.split('@')[0]);
      }
    }
    return response;
  },
  
  getCurrentUser: () => api.get('/auth/me'),
  
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('isLoggedIn');
    window.location.href = '/login';
  }
};

// Project API
export const projectAPI = {
  create: (name: string, description?: string, metadata = {}) =>
    api.post('/projects', { name, description, metadata }),
  
  getAll: () => api.get('/projects'),
  
  getById: (id: number) => api.get(`/projects/${id}`),
  
  update: (id: number, name: string, description?: string) =>
    api.put(`/projects/${id}`, { name, description }),
  
  delete: (id: number) => api.delete(`/projects/${id}`)
};

// CSV API
export const csvAPI = {
  upload: (projectId: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/csv/upload/${projectId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  
  getByProject: (projectId: number) => api.get(`/csv/project/${projectId}`),
  
  delete: (id: number) => api.delete(`/csv/${id}`)
};

// Chart API
export const chartAPI = {
  create: (projectId: number, title: string, chartType: string, config: any, dataQuery: string | null = null) =>
    api.post(`/charts/${projectId}`, {
      title,
      chart_type: chartType,
      config,
      data_query: dataQuery
    }),
  
  getByProject: (projectId: number) => api.get(`/charts/project/${projectId}`),
  
  getById: (id: number) => api.get(`/charts/${id}`),
  
  update: (id: number, title: string, config?: any) =>
    api.put(`/charts/${id}`, { title, config }),
  
  delete: (id: number) => api.delete(`/charts/${id}`)
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  
  getRecentProjects: () => api.get('/dashboard/recent-projects')
};

// Analytics API
export const analyticsAPI = {
  getAnalytics: (projectId: number) => api.get(`/analytics/${projectId}`),
  
  getChartData: (chartId: number) => api.get(`/analytics/chart/${chartId}`),
  
  generateInsights: (projectId: number, data: any) => 
    api.post(`/analytics/insights/${projectId}`, data),
  
  correlationAnalysis: (csvDataId: number, xColumn: string, yColumn: string, method: string = "pearson") =>
    api.post(`/analytics/correlation-analysis/${csvDataId}`, {
      x_column: xColumn,
      y_column: yColumn,
      method: method
    }),
  
  getCorrelationMatrix: (csvDataId: number) =>
    api.get(`/analytics/correlation/${csvDataId}`),
  
  getStats: (csvDataId: number) =>
    api.get(`/analytics/stats/${csvDataId}`)
};

export default api;

