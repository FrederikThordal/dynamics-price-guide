import { apiClient } from '@/db/apiClient';
import type { DbExchangeRate } from '@/db/types';

export const exchangeRatesRepo = {
  async list(): Promise<DbExchangeRate[]> {
    return apiClient.get<DbExchangeRate[]>('/db/exchange-rates');
  },

  async updateRate(id: string, rate: number) {
    return apiClient.put<DbExchangeRate[]>(`/db/exchange-rates/${id}`, { rate });
  }
};
