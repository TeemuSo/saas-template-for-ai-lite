import type { Database } from './database.types';

export type { Database };

export type User = Database['public']['Tables']['users']['Row']
export type Purchase = Database['public']['Tables']['purchases']['Row']
export type NewUser = Database['public']['Tables']['users']['Insert']
export type NewPurchase = Database['public']['Tables']['purchases']['Insert']
