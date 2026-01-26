import { env } from '@/config/env';
import { supabaseStorage } from '@/storage/supabaseStorage';
import type { StorageClient } from '@/storage/types';

let storageClient: StorageClient | null = null;

const createStorageClient = (): StorageClient => {
  switch (env.storageProvider) {
    case 'azure':
      // Placeholder for Azure Blob Storage adapter.
      return supabaseStorage;
    case 'supabase':
    default:
      return supabaseStorage;
  }
};

export const getStorage = (): StorageClient => {
  if (!storageClient) {
    storageClient = createStorageClient();
  }
  return storageClient;
};

export type { StorageClient } from '@/storage/types';