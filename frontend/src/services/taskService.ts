import axios from 'axios';
import { Task, TaskStats, TaskFilters } from '../contexts/TaskContext';

const API_BASE_URL = process.env.REACT_APP_TASKS_SERVICE_URL || 'http://localhost:3002';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/tasks`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token a todas las peticiones
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface CreateTaskRequest {
  title: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  tags?: string[];
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  tags?: string[];
}

export interface TasksResponse {
  tasks: Task[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalTasks: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

class TaskService {
  async getTasks(page = 1, limit = 10, filters: TaskFilters = {}): Promise<TasksResponse> {
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      
      if (filters.status) params.append('status', filters.status);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.search) params.append('search', filters.search);
      if (filters.tags) params.append('tags', filters.tags.join(','));
      if (filters.dueDateFrom) params.append('dueDateFrom', filters.dueDateFrom);
      if (filters.dueDateTo) params.append('dueDateTo', filters.dueDateTo);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

      const response = await api.get(`?${params}`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al obtener tareas');
    }
  }

  async getTaskById(taskId: string): Promise<Task> {
    try {
      const response = await api.get(`/${taskId}`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al obtener tarea');
    }
  }

  async createTask(taskData: CreateTaskRequest): Promise<Task> {
    try {
      const response = await api.post('/', taskData);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al crear tarea');
    }
  }

  async updateTask(taskId: string, taskData: UpdateTaskRequest): Promise<Task> {
    try {
      const response = await api.put(`/${taskId}`, taskData);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al actualizar tarea');
    }
  }

  async deleteTask(taskId: string): Promise<void> {
    try {
      await api.delete(`/${taskId}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al eliminar tarea');
    }
  }

  async completeTask(taskId: string): Promise<Task> {
    try {
      const response = await api.patch(`/${taskId}/complete`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al completar tarea');
    }
  }

  async changeTaskPriority(taskId: string, priority: string): Promise<Task> {
    try {
      const response = await api.patch(`/${taskId}/priority`, { priority });
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al cambiar prioridad');
    }
  }

  async getStats(): Promise<TaskStats> {
    try {
      const response = await api.get('/stats');
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al obtener estadísticas');
    }
  }

  async getUpcomingTasks(days = 7): Promise<Task[]> {
    try {
      const response = await api.get(`/upcoming?days=${days}`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al obtener tareas próximas');
    }
  }

  async getOverdueTasks(): Promise<Task[]> {
    try {
      const response = await api.get('/overdue');
      return response.data.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Error al obtener tareas vencidas');
    }
  }
}

export const taskService = new TaskService();
