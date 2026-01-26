export type EnvConfig = {
  apiBaseUrl: string;
  databaseUrl: string;
  storageProvider: string;
  supabaseUrl: string;
  supabasePublishableKey: string;
  supabaseProjectId: string;
  azureStorageAccount: string;
  azureStorageContainer: string;
  azureStorageConnectionString: string;
};

const metaEnv = import.meta.env as Record<string, string | undefined>;

const getEnvValue = (...keys: string[]) => {
  for (const key of keys) {
    const value = metaEnv[key];
    if (value) return value;
  }
  return '';
};

export const env: EnvConfig = {
  apiBaseUrl: getEnvValue('VITE_API_BASE_URL') || '/api',
  databaseUrl: getEnvValue('VITE_DATABASE_URL', 'DATABASE_URL'),
  storageProvider: getEnvValue('VITE_STORAGE_PROVIDER', 'STORAGE_PROVIDER') || 'supabase',
  supabaseUrl: getEnvValue('VITE_SUPABASE_URL', 'SUPABASE_URL') || 'http://127.0.0.1:54321',
  supabasePublishableKey: getEnvValue('VITE_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_PUBLISHABLE_KEY'),
  supabaseProjectId: getEnvValue('VITE_SUPABASE_PROJECT_ID', 'SUPABASE_PROJECT_ID'),
  azureStorageAccount: getEnvValue('VITE_AZURE_STORAGE_ACCOUNT', 'AZURE_STORAGE_ACCOUNT'),
  azureStorageContainer: getEnvValue('VITE_AZURE_STORAGE_CONTAINER', 'AZURE_STORAGE_CONTAINER'),
  azureStorageConnectionString: getEnvValue('VITE_AZURE_STORAGE_CONNECTION_STRING', 'AZURE_STORAGE_CONNECTION_STRING')
};
