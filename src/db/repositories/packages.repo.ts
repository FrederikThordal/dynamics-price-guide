import { apiClient } from '@/db/apiClient';
import type { DbPackage } from '@/db/types';

export type PackageInput = DbPackage;

export const packagesRepo = {
  async list(): Promise<DbPackage[]> {
    return apiClient.get<DbPackage[]>('/db/packages');
  },

  async create(pkg: PackageInput) {
    return apiClient.post<DbPackage[]>('/db/packages', pkg);
  },

  async update(pkg: PackageInput) {
    return apiClient.put<DbPackage[]>(`/db/packages/${pkg.id}`, pkg);
  },

  async remove(id: string) {
    await apiClient.delete<void>(`/db/packages/${id}`);
  }
};
