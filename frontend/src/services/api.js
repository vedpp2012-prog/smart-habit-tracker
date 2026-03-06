import axios from 'axios';
import { supabase } from '../supabaseClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Automatically attach Supabase JWT to every request
api.interceptors.request.use(async (config) => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  return config;
});

// ── Habits ────────────────────────────────────────
export const getHabits = () => api.get('/habits');
export const getHabit = (id) => api.get(`/habits/${id}`);
export const createHabit = (data) => api.post('/habits', data);
export const updateHabit = (id, data) => api.put(`/habits/${id}`, data);
export const deleteHabit = (id) => api.delete(`/habits/${id}`);

// ── Completions ───────────────────────────────────
export const completeHabit = (habitId, notes = '') =>
  api.post(`/habits/${habitId}/complete`, { notes });
export const getHabitLogs = (habitId) => api.get(`/habits/${habitId}/logs`);
export const getWeeklyLogs = () => api.get('/habits/logs/week');

// ── Streaks ───────────────────────────────────────
export const getStreaks = () => api.get('/streaks');

// ── Points ────────────────────────────────────────
export const getPoints = () => api.get('/points');

// ── Achievements ──────────────────────────────────
export const getUserAchievements = () => api.get('/achievements');
export const getAllAchievements = () => api.get('/achievements/all');
