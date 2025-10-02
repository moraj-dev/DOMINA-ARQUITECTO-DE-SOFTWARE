import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { taskService } from '../services/taskService';
import { useAuth } from './AuthContext';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueDate?: string;
  completedAt?: string;
  tags?: string[];
  daysUntilDue?: number;
  isOverdue?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  cancelled: number;
  overdue: number;
  completionRate: number;
}

export interface TaskFilters {
  status?: string;
  priority?: string;
  search?: string;
  tags?: string[];
  dueDateFrom?: string;
  dueDateTo?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface TaskContextType {
  tasks: Task[];
  stats: TaskStats | null;
  upcomingTasks: Task[];
  overdueTasks: Task[];
  loading: boolean;
  error: string | null;
  filters: TaskFilters;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalTasks: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  fetchTasks: (page?: number, newFilters?: TaskFilters) => Promise<void>;
  fetchStats: () => Promise<void>;
  fetchUpcomingTasks: () => Promise<void>;
  fetchOverdueTasks: () => Promise<void>;
  createTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTask: (taskId: string, taskData: Partial<Task>) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  completeTask: (taskId: string) => Promise<void>;
  changeTaskPriority: (taskId: string, priority: string) => Promise<void>;
  setFilters: (filters: TaskFilters) => void;
  clearError: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

interface TaskProviderProps {
  children: ReactNode;
}

export function TaskProvider({ children }: TaskProviderProps) {
  const { user, token } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [upcomingTasks, setUpcomingTasks] = useState<Task[]>([]);
  const [overdueTasks, setOverdueTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TaskFilters>({});
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTasks: 0,
    hasNext: false,
    hasPrev: false
  });

  const fetchTasks = useCallback(async (page = 1, newFilters = filters) => {
    if (!user || !token) return;

    try {
      setLoading(true);
      setError(null);
      
      const response = await taskService.getTasks(page, 10, newFilters);
      
      setTasks(response.tasks);
      setPagination(response.pagination);
      setFilters(newFilters);
    } catch (error: any) {
      setError(error.message || 'Error al cargar tareas');
    } finally {
      setLoading(false);
    }
  }, [user, token, filters]);

  const fetchStats = useCallback(async () => {
    if (!user || !token) return;

    try {
      const response = await taskService.getStats();
      setStats(response);
    } catch (error: any) {
      console.error('Error al cargar estadísticas:', error);
    }
  }, [user, token]);

  const fetchUpcomingTasks = useCallback(async () => {
    if (!user || !token) return;

    try {
      const response = await taskService.getUpcomingTasks();
      setUpcomingTasks(response);
    } catch (error: any) {
      console.error('Error al cargar tareas próximas:', error);
    }
  }, [user, token]);

  const fetchOverdueTasks = useCallback(async () => {
    if (!user || !token) return;

    try {
      const response = await taskService.getOverdueTasks();
      setOverdueTasks(response);
    } catch (error: any) {
      console.error('Error al cargar tareas vencidas:', error);
    }
  }, [user, token]);

  const createTask = useCallback(async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!user || !token) return;

    try {
      setLoading(true);
      setError(null);
      
      await taskService.createTask(taskData);
      await fetchTasks(pagination.currentPage, filters);
      await fetchStats();
    } catch (error: any) {
      setError(error.message || 'Error al crear tarea');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, token, fetchTasks, fetchStats, pagination.currentPage, filters]);

  const updateTask = useCallback(async (taskId: string, taskData: Partial<Task>) => {
    if (!user || !token) return;

    try {
      setLoading(true);
      setError(null);
      
      await taskService.updateTask(taskId, taskData);
      await fetchTasks(pagination.currentPage, filters);
      await fetchStats();
    } catch (error: any) {
      setError(error.message || 'Error al actualizar tarea');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, token, fetchTasks, fetchStats, pagination.currentPage, filters]);

  const deleteTask = useCallback(async (taskId: string) => {
    if (!user || !token) return;

    try {
      setLoading(true);
      setError(null);
      
      await taskService.deleteTask(taskId);
      await fetchTasks(pagination.currentPage, filters);
      await fetchStats();
    } catch (error: any) {
      setError(error.message || 'Error al eliminar tarea');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, token, fetchTasks, fetchStats, pagination.currentPage, filters]);

  const completeTask = useCallback(async (taskId: string) => {
    if (!user || !token) return;

    try {
      setLoading(true);
      setError(null);
      
      await taskService.completeTask(taskId);
      await fetchTasks(pagination.currentPage, filters);
      await fetchStats();
    } catch (error: any) {
      setError(error.message || 'Error al completar tarea');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, token, fetchTasks, fetchStats, pagination.currentPage, filters]);

  const changeTaskPriority = useCallback(async (taskId: string, priority: string) => {
    if (!user || !token) return;

    try {
      setLoading(true);
      setError(null);
      
      await taskService.changeTaskPriority(taskId, priority);
      await fetchTasks(pagination.currentPage, filters);
    } catch (error: any) {
      setError(error.message || 'Error al cambiar prioridad');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, token, fetchTasks, pagination.currentPage, filters]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const setFiltersCallback = useCallback((newFilters: TaskFilters) => {
    setFilters(newFilters);
  }, []);

  useEffect(() => {
    if (user && token) {
      fetchTasks();
      fetchStats();
      fetchUpcomingTasks();
      fetchOverdueTasks();
    }
  }, [user, token, fetchTasks, fetchStats, fetchUpcomingTasks, fetchOverdueTasks]);

  const value: TaskContextType = {
    tasks,
    stats,
    upcomingTasks,
    overdueTasks,
    loading,
    error,
    filters,
    pagination,
    fetchTasks,
    fetchStats,
    fetchUpcomingTasks,
    fetchOverdueTasks,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    changeTaskPriority,
    setFilters: setFiltersCallback,
    clearError
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks debe ser usado dentro de un TaskProvider');
  }
  return context;
}
