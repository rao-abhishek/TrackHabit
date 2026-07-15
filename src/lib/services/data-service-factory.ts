// ============================================================================
// Data Service Factory
// ============================================================================
// Runtime factory that inspects environment variables and returns
// the appropriate IDataService implementation:
// - Supabase when credentials are present
// - localStorage when credentials are missing

import type { IDataService } from './data-service.interface';
import { SupabaseDataService } from './supabase-data-service';
import { LocalStorageDataService } from './local-storage-data-service';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase/client';

let serviceInstance: IDataService | null = null;

/**
 * Returns the singleton data service instance.
 * Automatically selects Supabase or localStorage based on env configuration.
 */
export function getDataService(): IDataService {
  if (serviceInstance) return serviceInstance;

  if (isSupabaseConfigured()) {
    const client = getSupabaseClient();
    if (client) {
      serviceInstance = new SupabaseDataService(client);
      return serviceInstance;
    }
  }

  // Fallback to localStorage
  serviceInstance = new LocalStorageDataService();
  return serviceInstance;
}

/**
 * Returns true if the app is running with Supabase backend.
 */
export function isUsingSupabase(): boolean {
  return isSupabaseConfigured() && getSupabaseClient() !== null;
}
