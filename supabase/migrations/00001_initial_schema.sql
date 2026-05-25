-- 1. Create Tables
-- Tenants Table
CREATE TABLE public.tenants (
    id UUID DEFAULT auth.uid() PRIMARY KEY, -- In a real scenario, this might be a custom ID, but for simplicity assuming tenant ID maps to auth.uid() or similar structure
    name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Profiles Table (Users belonging to a tenant)
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT CHECK (role IN ('admin', 'designer', 'viewer')) DEFAULT 'viewer',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Projects Table (Projects belonging to a tenant)
CREATE TABLE public.projects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID REFERENCES public.tenants(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row-Level Security (RLS)
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
-- Function to get the current user's tenant_id from their JWT
-- Assuming the JWT contains app_metadata: { "tenant_id": "some-uuid" }
CREATE OR REPLACE FUNCTION auth.tenant_id() RETURNS UUID AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.app_metadata', true)::json->>'tenant_id', '')::UUID;
$$ LANGUAGE SQL STABLE;

-- Tenants: Users can only see their own tenant
CREATE POLICY "Tenants are viewable by users in that tenant"
ON public.tenants FOR SELECT
USING (id = auth.tenant_id());

-- Profiles: Users can only see profiles in their tenant
CREATE POLICY "Profiles are viewable by users in the same tenant"
ON public.profiles FOR SELECT
USING (tenant_id = auth.tenant_id());

CREATE POLICY "Profiles can be updated by admins in the same tenant"
ON public.profiles FOR UPDATE
USING (tenant_id = auth.tenant_id() AND (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'admin');

-- Projects: Users can only CRUD projects in their tenant
CREATE POLICY "Projects are viewable by users in the same tenant"
ON public.projects FOR SELECT
USING (tenant_id = auth.tenant_id());

CREATE POLICY "Projects can be inserted by users in the same tenant"
ON public.projects FOR INSERT
WITH CHECK (tenant_id = auth.tenant_id());

CREATE POLICY "Projects can be updated by users in the same tenant"
ON public.projects FOR UPDATE
USING (tenant_id = auth.tenant_id());

CREATE POLICY "Projects can be deleted by users in the same tenant"
ON public.projects FOR DELETE
USING (tenant_id = auth.tenant_id());

-- 4. Storage Bucket Policies
-- Assuming a bucket named 'project-images'
-- Enable RLS on storage.objects
-- Note: Storage policies require the pg_crypto extension or similar to parse path, but we can use bucket and auth.tenant_id()
-- A common pattern is `project-images/<tenant_id>/<project_id>/image.jpg`

-- Ensure bucket exists (this is usually done via API, but we'll include it conceptually or use a standard approach)
-- INSERT INTO storage.buckets (id, name) VALUES ('project-images', 'project-images');

CREATE POLICY "Images are viewable by users in the same tenant"
ON storage.objects FOR SELECT
USING (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1] = auth.tenant_id()::text
);

CREATE POLICY "Images can be uploaded by users in the same tenant"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1] = auth.tenant_id()::text
);

CREATE POLICY "Images can be updated by users in the same tenant"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1] = auth.tenant_id()::text
);

CREATE POLICY "Images can be deleted by users in the same tenant"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'project-images' AND
    (storage.foldername(name))[1] = auth.tenant_id()::text
);
