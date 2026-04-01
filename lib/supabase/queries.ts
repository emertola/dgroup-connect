/**
 * Database query helpers
 * Type-safe query functions for common database operations
 */

import { createClient } from '@/lib/supabase/server'
import type { SmallGroup, SmallGroupInsert, SmallGroupUpdate, GroupCategory } from './types'

/**
 * Get all active small groups
 */
export async function getActiveGroups() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .select('*')
    .eq('is_active', true)
    .order('name')
  
  if (error) throw error
  return data as SmallGroup[]
}

/**
 * Get a single group by ID
 */
export async function getGroupById(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) throw error
  return data as SmallGroup
}

/**
 * Get groups by category
 */
export async function getGroupsByCategory(category: GroupCategory) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .select('*')
    .eq('category', category)
    .eq('is_active', true)
    .order('name')
  
  if (error) throw error
  return data as SmallGroup[]
}

/**
 * Search groups by text (uses full-text search)
 */
export async function searchGroups(searchTerm: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .rpc('search_groups', { search_term: searchTerm })
  
  if (error) throw error
  return data as SmallGroup[]
}

/**
 * Find groups near a location (within radius)
 */
export async function getGroupsNearLocation(
  latitude: number,
  longitude: number,
  radiusMeters: number = 5000
) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .rpc('groups_near_location', {
      search_lat: latitude,
      search_lng: longitude,
      radius_meters: radiusMeters,
    })
  
  if (error) throw error
  return data
}

/**
 * Create a new small group (admin only)
 */
export async function createGroup(group: SmallGroupInsert) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .insert(group)
    .select()
    .single()
  
  if (error) throw error
  return data as SmallGroup
}

/**
 * Update a small group (admin only)
 */
export async function updateGroup(id: string, updates: SmallGroupUpdate) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data as SmallGroup
}

/**
 * Delete a small group (admin only)
 */
export async function deleteGroup(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('small_groups')
    .delete()
    .eq('id', id)
  
  if (error) throw error
}

/**
 * Toggle group visibility (admin only)
 */
export async function toggleGroupVisibility(id: string, isActive: boolean) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .update({ is_active: isActive })
    .eq('id', id)
    .select()
    .single()
  
  if (error) throw error
  return data as SmallGroup
}

/**
 * Get all groups for admin view (includes inactive)
 */
export async function getAllGroupsForAdmin() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .select('*')
    .order('name')
  
  if (error) throw error
  return data as SmallGroup[]
}
