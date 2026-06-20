import type { LevelData, LevelListItem, ApiResponse } from '@shared/types.js';

const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const data = (await response.json()) as ApiResponse<T>;

  if (!data.success || !response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data.data as T;
}

export const levelApi = {
  getAll: () => request<LevelListItem[]>('/levels'),

  getById: (id: string) => request<LevelData>(`/levels/${id}`),

  create: (level: Omit<LevelData, 'id' | 'createdAt' | 'updatedAt'>) =>
    request<LevelData>('/levels', {
      method: 'POST',
      body: JSON.stringify(level),
    }),

  update: (id: string, level: Partial<LevelData>) =>
    request<LevelData>(`/levels/${id}`, {
      method: 'PUT',
      body: JSON.stringify(level),
    }),

  delete: (id: string) =>
    request<void>(`/levels/${id}`, {
      method: 'DELETE',
    }),
};
