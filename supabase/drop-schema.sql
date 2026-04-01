-- Drop Schema Script
-- Run this in Supabase SQL Editor BEFORE running schema.sql
-- This will remove all existing tables, types, and functions

DROP TABLE IF EXISTS small_groups CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TYPE IF EXISTS group_category CASCADE;
DROP TYPE IF EXISTS admin_role CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;
DROP FUNCTION IF EXISTS search_groups CASCADE;
DROP FUNCTION IF EXISTS groups_near_location CASCADE;
