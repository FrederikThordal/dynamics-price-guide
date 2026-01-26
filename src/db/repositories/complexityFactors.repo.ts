import { apiClient } from '@/db/apiClient';
import type { DbComplexityFactor } from '@/db/types';

export type ComplexityFactorInput = Omit<DbComplexityFactor, 'labels'> & { labels: string[] };

export const complexityFactorsRepo = {
  async list(): Promise<DbComplexityFactor[]> {
    return apiClient.get<DbComplexityFactor[]>('/db/complexity-factors');
  },

  async create(factor: ComplexityFactorInput) {
    return apiClient.post<DbComplexityFactor[]>('/db/complexity-factors', factor);
  },

  async update(factor: DbComplexityFactor) {
    return apiClient.put<DbComplexityFactor[]>(`/db/complexity-factors/${factor.id}`, factor);
  },

  async remove(id: string) {
    await apiClient.delete<void>(`/db/complexity-factors/${id}`);
  }
};
