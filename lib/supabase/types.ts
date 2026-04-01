/**
 * Database type definitions for Church Small Group Connect
 * 
 * To auto-generate these types from your Supabase schema:
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > lib/supabase/types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type GroupCategory = 
  | 'youth'
  | 'men'
  | 'women'
  | 'mixed'
  | 'couples'
  | 'seniors'
  | 'other'

export type AdminRole = 
  | 'super_admin'
  | 'group_admin'

export interface Database {
  public: {
    Tables: {
      small_groups: {
        Row: {
          id: string
          name: string
          category: GroupCategory
          description: string | null
          schedule: string
          address: string
          latitude: number
          longitude: number
          location: unknown | null // PostGIS geography type
          leader_name: string
          leader_phone: string | null
          leader_email: string | null
          is_active: boolean
          managed_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          category: GroupCategory
          description?: string | null
          schedule: string
          address: string
          latitude: number
          longitude: number
          leader_name: string
          leader_phone?: string | null
          leader_email?: string | null
          is_active?: boolean
          managed_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          category?: GroupCategory
          description?: string | null
          schedule?: string
          address?: string
          latitude?: number
          longitude?: number
          leader_name?: string
          leader_phone?: string | null
          leader_email?: string | null
          is_active?: boolean
          managed_by?: string | null
          updated_at?: string
        }
      }
      admins: {
        Row: {
          id: string
          email: string
          full_name: string
          role: AdminRole
          is_active: boolean
          created_at: string
          updated_at: string
          auth_user_id: string | null
        }
        Insert: {
          id?: string
          email: string
          full_name: string
          role?: AdminRole
          is_active?: boolean
          created_at?: string
          updated_at?: string
          auth_user_id?: string | null
        }
        Update: {
          id?: string
          email?: string
          full_name?: string
          role?: AdminRole
          is_active?: boolean
          updated_at?: string
          auth_user_id?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      search_groups: {
        Args: { search_term: string }
        Returns: Database['public']['Tables']['small_groups']['Row'][]
      }
      groups_near_location: {
        Args: {
          search_lat: number
          search_lng: number
          radius_meters?: number
        }
        Returns: {
          id: string
          name: string
          category: GroupCategory
          distance_meters: number
        }[]
      }
    }
    Enums: {
      group_category: GroupCategory
      admin_role: AdminRole
    }
  }
}

// Helper types for easier usage
export type SmallGroup = Database['public']['Tables']['small_groups']['Row']
export type SmallGroupInsert = Database['public']['Tables']['small_groups']['Insert']
export type SmallGroupUpdate = Database['public']['Tables']['small_groups']['Update']

export type Admin = Database['public']['Tables']['admins']['Row']
export type AdminInsert = Database['public']['Tables']['admins']['Insert']
export type AdminUpdate = Database['public']['Tables']['admins']['Update']
