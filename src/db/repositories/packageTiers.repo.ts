import { apiClient } from '@/db/apiClient';
import type { DbPackageTier } from '@/db/types';

export type PackageTierInput = Omit<DbPackageTier, 'id'> & { id?: string };

export const packageTiersRepo = {
  async listByPackageId(packageId: string): Promise<DbPackageTier[]> {
    return apiClient.get<DbPackageTier[]>('/db/package-tiers', { package_id: packageId });
  },

  async create(tier: PackageTierInput) {
    return apiClient.post<DbPackageTier[]>('/db/package-tiers', tier);
  },

  async update(tier: PackageTierInput & { id: string }) {
    return apiClient.put<DbPackageTier[]>(`/db/package-tiers/${tier.id}`, tier);
  },

  async remove(id: string) {
    await apiClient.delete<void>(`/db/package-tiers/${id}`);
  }
};
