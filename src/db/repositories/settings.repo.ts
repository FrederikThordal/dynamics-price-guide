import { apiClient } from '@/db/apiClient';
import type { DbSettings } from '@/db/types';

export const settingsRepo = {
  async get(): Promise<DbSettings> {
    return apiClient.get<DbSettings>('/db/settings');
  },

  async update(id: string, newSettings: Partial<DbSettings>) {
    return apiClient.put<DbSettings[]>(`/db/settings/${id}`, newSettings);
  }
};
