import { getDb } from '@/db';
import type { StorageClient, StorageResult, StorageUploadOptions } from '@/storage/types';

export const supabaseStorage: StorageClient = {
  async upload(bucket, path, file, options): Promise<StorageResult<{ path: string }>> {
    const { data, error } = await getDb()
      .storage
      .from(bucket)
      .upload(path, file, options as StorageUploadOptions | undefined);
    return { data: data ? { path: data.path } : null, error };
  },

  async download(bucket, path): Promise<StorageResult<Blob>> {
    const { data, error } = await getDb()
      .storage
      .from(bucket)
      .download(path);
    return { data: data || null, error };
  },

  async remove(bucket, paths): Promise<StorageResult<unknown>> {
    const { data, error } = await getDb()
      .storage
      .from(bucket)
      .remove(paths);
    return { data: data || null, error };
  },

  getPublicUrl(bucket, path): string {
    const { data } = getDb()
      .storage
      .from(bucket)
      .getPublicUrl(path);
    return data.publicUrl;
  }
};