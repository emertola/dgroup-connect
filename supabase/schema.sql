-- Small Group Connect Database Schema
-- Run this in your Supabase SQL Editor

-- Enable PostGIS extension for geographic queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create enum for group categories
CREATE TYPE group_category AS ENUM (
  'youth',
  'men',
  'women',
  'mixed',
  'couples',
  'seniors',
  'other'
);

-- Create enum for admin roles
CREATE TYPE admin_role AS ENUM (
  'super_admin',
  'group_admin'
);

-- ============================================================================
-- ADMINS TABLE - Back-office users with role-based access
-- ============================================================================
CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role admin_role NOT NULL DEFAULT 'group_admin',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Link to Supabase Auth
  auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE
);

-- ============================================================================
-- SMALL_GROUPS TABLE - Core group information with embedded leader details
-- ============================================================================
CREATE TABLE small_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Group Information
  name TEXT NOT NULL CHECK (char_length(name) <= 100),
  category group_category NOT NULL,
  description TEXT CHECK (char_length(description) <= 500),
  schedule TEXT NOT NULL CHECK (char_length(schedule) <= 150),
  
  -- Location Information
  address TEXT NOT NULL CHECK (char_length(address) <= 255),
  latitude DECIMAL(10, 7) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DECIMAL(10, 7) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  
  -- Optional: PostGIS geography point for advanced geo queries
  location GEOGRAPHY(POINT, 4326) GENERATED ALWAYS AS (
    ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
  ) STORED,
  
  -- Leader Information (embedded in group record)
  leader_name TEXT NOT NULL CHECK (char_length(leader_name) <= 100),
  leader_phone TEXT CHECK (char_length(leader_phone) <= 20),
  leader_email TEXT CHECK (char_length(leader_email) <= 150),
  
  -- Visibility & Ownership
  is_active BOOLEAN NOT NULL DEFAULT true,
  managed_by UUID REFERENCES admins(id) ON DELETE SET NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- INDEXES for performance
-- ============================================================================

-- Admins
CREATE INDEX idx_admins_email ON admins(email);
CREATE INDEX idx_admins_auth_user_id ON admins(auth_user_id);
CREATE INDEX idx_admins_role ON admins(role);

-- Small Groups
CREATE INDEX idx_small_groups_category ON small_groups(category);
CREATE INDEX idx_small_groups_is_active ON small_groups(is_active);
CREATE INDEX idx_small_groups_managed_by ON small_groups(managed_by);
CREATE INDEX idx_small_groups_location ON small_groups USING GIST(location);

-- Full-text search index for group names and descriptions
CREATE INDEX idx_small_groups_search ON small_groups 
  USING GIN(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- ============================================================================
-- UPDATED_AT TRIGGERS - Auto-update timestamps
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_admins_updated_at
  BEFORE UPDATE ON admins
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_small_groups_updated_at
  BEFORE UPDATE ON small_groups
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE small_groups ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- SMALL_GROUPS POLICIES
-- ============================================================================

-- Public read access for active groups (visitor app)
CREATE POLICY "Anyone can view active groups"
  ON small_groups
  FOR SELECT
  USING (is_active = true);

-- Super admins can do everything
CREATE POLICY "Super admins have full access"
  ON small_groups
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.auth_user_id = auth.uid()
      AND admins.role = 'super_admin'
      AND admins.is_active = true
    )
  );

-- Group admins can update their own groups
CREATE POLICY "Group admins can update their own groups"
  ON small_groups
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.auth_user_id = auth.uid()
      AND admins.id = small_groups.managed_by
      AND admins.is_active = true
    )
  );

-- Group admins can view all groups (for back-office)
CREATE POLICY "Admins can view all groups"
  ON small_groups
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.auth_user_id = auth.uid()
      AND admins.is_active = true
    )
  );

-- ============================================================================
-- ADMINS POLICIES
-- ============================================================================

-- Only super admins can manage admin records
CREATE POLICY "Super admins can manage all admins"
  ON admins
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM admins
      WHERE admins.auth_user_id = auth.uid()
      AND admins.role = 'super_admin'
      AND admins.is_active = true
    )
  );

-- Admins can view their own record
CREATE POLICY "Admins can view their own record"
  ON admins
  FOR SELECT
  USING (auth_user_id = auth.uid());

-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- Function to search groups by text
CREATE OR REPLACE FUNCTION search_groups(search_term TEXT)
RETURNS SETOF small_groups AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM small_groups
  WHERE is_active = true
    AND to_tsvector('english', name || ' ' || COALESCE(description, '')) 
        @@ plainto_tsquery('english', search_term)
  ORDER BY name;
END;
$$ LANGUAGE plpgsql STABLE;

-- Function to find groups near a location (within radius in meters)
CREATE OR REPLACE FUNCTION groups_near_location(
  search_lat DECIMAL,
  search_lng DECIMAL,
  radius_meters INTEGER DEFAULT 5000
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  category group_category,
  distance_meters DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    sg.id,
    sg.name,
    sg.category,
    ST_Distance(
      sg.location,
      ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography
    ) AS distance_meters
  FROM small_groups sg
  WHERE sg.is_active = true
    AND ST_DWithin(
      sg.location,
      ST_SetSRID(ST_MakePoint(search_lng, search_lat), 4326)::geography,
      radius_meters
    )
  ORDER BY distance_meters;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================================================
-- SEED DATA (Optional - for testing)
-- ============================================================================

-- Insert a super admin (you'll need to create this user in Supabase Auth first)
-- Replace 'YOUR_AUTH_USER_ID' with the actual UUID from Supabase Auth
/*
INSERT INTO admins (auth_user_id, email, full_name, role) VALUES
  ('YOUR_AUTH_USER_ID', 'admin@church.com', 'Super Admin', 'super_admin');
*/

-- Sample groups (optional)
/*
INSERT INTO small_groups (
  name, category, description, schedule, 
  address, latitude, longitude,
  leader_name, leader_phone, leader_email
) VALUES
  (
    'Young Professionals Fellowship',
    'youth',
    'A group for young professionals to connect, pray, and grow together. Follow us on Instagram @ypf_church',
    'Every Thursday, 7:00 PM',
    '123 Main Street, Quezon City, Metro Manila',
    14.6760,
    121.0437,
    'Maria Santos',
    '+63-917-123-4567',
    'maria.santos@example.com'
  ),
  (
    'Men of Faith',
    'men',
    'Weekly Bible study and fellowship for men',
    'Every Saturday, 6:00 AM',
    '456 Church Avenue, Makati City, Metro Manila',
    14.5547,
    121.0244,
    'Juan Dela Cruz',
    null,
    'juan@example.com'
  );
*/
