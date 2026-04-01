# Database Setup Guide - Supabase

This project uses **Supabase** (PostgreSQL) for database management, authentication, and real-time features.

## Setup Instructions

### 1. Install Supabase Dependencies

Run the following command to install the required Supabase packages:

```bash
npm install @supabase/supabase-js @supabase/ssr
```

### 2. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Fill in your project details:
   - **Name**: dgroup-connect (or your preferred name)
   - **Database Password**: Choose a strong password
   - **Region**: Select the closest region to your users
4. Wait for the project to be created (~2 minutes)

### 3. Get Your API Keys

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`) - **Keep this secret!**

### 4. Configure Environment Variables

1. Open the `.env.local` file in the project root
2. Replace the placeholder values with your actual Supabase credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

3. **Never commit `.env.local`** - it's already in `.gitignore`

### 5. Database Schema

✅ **Schema files created!** See [`supabase/schema.sql`](../supabase/schema.sql)

#### Core Tables:
- **small_groups** - Group information with embedded leader contact details and geocoded location
- **admins** - Back-office admin users with role-based access (Super Admin / Group Admin)

#### Features Included:
- ✅ PostGIS extension for geographic queries
- ✅ Enums for group_category and admin_role
- ✅ Row Level Security (RLS) policies
- ✅ Auto-updating timestamps
- ✅ Full-text search on group names/descriptions
- ✅ Geographic search (find groups near location)
- ✅ Proper indexes for performance

#### How to Create Your Schema:

**Option 1: Using Supabase SQL Editor (Recommended)**
1. Go to your Supabase project → **SQL Editor**
2. Click "New Query"
3. Copy the contents of `supabase/schema.sql`
4. Paste and click "Run"
5. ✅ Done! Your database is ready

**Option 2: Using Supabase CLI**
```bash
# Install Supabase CLI globally
npm install -g supabase

# Login to Supabase
supabase login

# Link to your project
supabase link --project-ref YOUR_PROJECT_ID

# Run the schema
supabase db push
```

## File Structure

```
lib/
  supabase/
    client.ts       # Browser client for Client Components
    server.ts       # Server client for Server Components/Actions
    middleware.ts   # Auth session refresh helper
    types.ts        # TypeScript types for database tables
middleware.ts       # Next.js middleware (auth token refresh)
```

## Usage Examples

### Client Component (Browser)
```typescript
'use client'

import { createClient } from '@/lib/supabase/client'
import { useEffect, useState } from 'react'

export function GroupList() {
  const [groups, setGroups] = useState([])
  const supabase = createClient()

  useEffect(() => {
    async function fetchGroups() {
      const { data } = await supabase
        .from('small_groups')
        .select('*')
      setGroups(data || [])
    }
    fetchGroups()
  }, [])

  return <div>{/* Render groups */}</div>
}
```

### Server Component
```typescript
import { createClient } from '@/lib/supabase/server'

export default async function GroupsPage() {
  const supabase = await createClient()
  
  const { data: groups } = await supabase
    .from('small_groups')
    .select('*')

  return <div>{/* Render groups */}</div>
}
```

### Server Action
```typescript
'use server'

import { createClient } from '@/lib/supabase/server'

export async function createGroup(formData: FormData) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('small_groups')
    .insert({
      name: formData.get('name'),
      description: formData.get('description'),
    })
    .select()
    .single()

  if (error) throw error
  return data
}
```

## Next Steps

1. ✅ Install dependencies: `npm install @supabase/supabase-js @supabase/ssr`
2. ✅ Configure `.env.local` with your Supabase credentials
3. ⏳ Create database schema (tables for groups, leaders, locations, admins)
4. ⏳ Set up Row Level Security (RLS) policies
5. ⏳ Enable authentication providers (email, Google, etc.)
6. ⏳ Create initial seed data for testing

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase + Next.js Guide](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
