import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
});

const STORAGE_KEY = 'lls-storage';

const getAuthHeaders = () => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const token = user?.token;
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const readStore = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"users":{},"tasks":[]}');
  } catch {
    return { users: {}, tasks: [] };
  }
};

const writeStore = (store) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
};

const isNetworkError = (error) => {
  const message = error?.message || '';
  return !error?.response && (message.includes('Network Error') || message.includes('ERR_NETWORK') || message.includes('Failed to fetch'));
};

const readUserTasks = (userId) => {
  const state = readStore();
  return (state.tasks || []).filter((task) => task.userId === userId);
};

const writeUserTasks = (userId, tasks) => {
  const state = readStore();
  const filtered = (state.tasks || []).filter((task) => task.userId !== userId);
  writeStore({ ...state, tasks: [...filtered, ...tasks] });
};

export const login = async (email, password) => {
  try {
    return await api.post('/auth/login', { email, password });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    const state = readStore();
    if (state.users?.[email] !== password) {
      throw new Error('Invalid email or password');
    }
    return { data: { token: `local-${email}`, user: { email } } };
  }
};

export const register = async (email, password) => {
  try {
    return await api.post('/auth/register', { email, password });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    const state = readStore();
    if (state.users?.[email]) {
      throw new Error('User already exists');
    }
    writeStore({ ...state, users: { ...(state.users || {}), [email]: password } });
    return { data: { token: `local-${email}`, user: { email } } };
  }
};

export const getTasks = async (userId) => {
  try {
    return await api.get(`/tasks?user_id=${userId}`, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return { data: readUserTasks(userId) };
  }
};

export const createTask = async (task) => {
  try {
    return await api.post('/tasks', task, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    const nextTask = { ...task, id: task.id || `${Date.now()}` };
    const state = readStore();
    const tasks = [...(state.tasks || []), nextTask];
    writeStore({ ...state, tasks });
    return { data: nextTask };
  }
};

export const updateTask = async (taskId, task) => {
  try {
    return await api.put(`/tasks/${taskId}`, task, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    const state = readStore();
    const tasks = (state.tasks || []).map((entry) => (entry.id === taskId ? { ...entry, ...task } : entry));
    writeStore({ ...state, tasks });
    return { data: tasks.find((entry) => entry.id === taskId) };
  }
};

export const deleteTask = async (taskId) => {
  try {
    return await api.delete(`/tasks/${taskId}`, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    const state = readStore();
    const tasks = (state.tasks || []).filter((entry) => entry.id !== taskId);
    writeStore({ ...state, tasks });
    return { data: { success: true } };
  }
};

export const prioritizeTasks = async (tasks) => {
  try {
    return await api.post('/ai/prioritize', { tasks }, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return { data: { result: `You have ${tasks.length || 0} tasks to prioritize. Focus on the highest-impact ones first.` } };
  }
};

export const generateSchedule = async (tasks, availableHours) => {
  try {
    return await api.post('/ai/schedule', { tasks, available_hours: availableHours }, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return { data: { schedule: `A simple plan for ${availableHours || 4} focused hours.` } };
  }
};

export const getReminders = async (tasks) => {
  try {
    return await api.post('/reminders', { tasks }, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return { data: { motivational_reminders: ['Start with one small task.', 'Protect your focus block.', 'Take a short reset break.'] } };
  }
};

export const getCoachAdvice = async (tasks) => {
  try {
    return await api.post('/ai/coach', { tasks }, { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    return { data: { result: 'Keep your top task visible and finish it before opening new tabs.' } };
  }
};

export const getAnalytics = async () => {
  try {
    return await api.get('/analytics', { headers: getAuthHeaders() });
  } catch (error) {
    if (!isNetworkError(error)) throw error;
    const state = readStore();
    const tasks = state.tasks || [];
    const completed = tasks.filter((task) => task.status === 'completed').length;
    const pending = tasks.length - completed;
    return { data: { completed_tasks: completed, pending_tasks: pending, productivity_trend: [4, 6, 5, 8] } };
  }
};
