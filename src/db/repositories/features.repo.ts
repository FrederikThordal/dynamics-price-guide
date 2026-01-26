import { apiClient } from '@/db/apiClient';
import type { DbFeature } from '@/db/types';

export type FeatureInput = Omit<DbFeature, 'id'> & { id?: string };

export const featuresRepo = {
  async listByPackageId(packageId: string): Promise<DbFeature[]> {
    return apiClient.get<DbFeature[]>('/db/features', { package_id: packageId });
  },

  async create(feature: FeatureInput) {
    return apiClient.post<DbFeature[]>('/db/features', feature);
  },

  async update(feature: FeatureInput & { id: string }) {
    return apiClient.put<DbFeature[]>(`/db/features/${feature.id}`, feature);
  },

  async remove(id: string) {
    await apiClient.delete<void>(`/db/features/${id}`);
  }
};
