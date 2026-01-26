export type StorageResult<T> = {
  data: T | null;
  error: unknown | null;
};

export type StorageUploadOptions = {
  cacheControl?: string;
  contentType?: string;
  upsert?: boolean;
};

export interface StorageClient {
  upload(
    bucket: string,
    path: string,
    file: File | Blob,
    options?: StorageUploadOptions
  ): Promise<StorageResult<{ path: string }>>;
  download(bucket: string, path: string): Promise<StorageResult<Blob>>;
  remove(bucket: string, paths: string[]): Promise<StorageResult<unknown>>;
  getPublicUrl(bucket: string, path: string): string;
}