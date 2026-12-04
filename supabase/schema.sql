-- ============================================================================
-- TasteBuzz — Supabase Database Schema, Hardened RLS Policies & Storage Setup
-- 100% Online Homemade Food & Custom Cake Delivery (Shibganj, Bangladesh)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. MENU ITEMS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    category TEXT NOT NULL CHECK (
        category IN (
            'Homestyle Meals',
            'Fast Food & Snacks',
            'Custom Cakes',
            'Desserts & Pithas'
        )
    ),
    image_url TEXT,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_menu_items_category ON public.menu_items (category);
CREATE INDEX IF NOT EXISTS idx_menu_items_available ON public.menu_items (is_available);
CREATE INDEX IF NOT EXISTS idx_menu_items_featured ON public.menu_items (is_featured);

-- Auto-update updated_at with immutable search_path (Supabase Advisor compliant)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_menu_items_updated_at ON public.menu_items;
CREATE TRIGGER set_menu_items_updated_at
    BEFORE UPDATE ON public.menu_items
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 2. ORDERS TABLE (Regular Food Orders + Custom Cake Inquiries)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    payment_method TEXT NOT NULL DEFAULT 'Cash on Delivery',
    notes TEXT,
    order_type TEXT NOT NULL DEFAULT 'regular' CHECK (
        order_type IN ('regular', 'custom_cake')
    ),
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    status TEXT NOT NULL DEFAULT 'Pending' CHECK (
        status IN (
            'Pending',
            'Confirmed',
            'Cooking',
            'Out for Delivery',
            'Delivered',
            'Cancelled'
        )
    ),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_order_type ON public.orders (order_type);

-- ============================================================================
-- 3. TABLE GRANTS & ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.menu_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.menu_items TO authenticated;
GRANT INSERT ON public.orders TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.orders TO authenticated;

ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- ---- menu_items policies ----
DROP POLICY IF EXISTS "Public can view menu items" ON public.menu_items;
CREATE POLICY "Public can view menu items"
    ON public.menu_items
    FOR SELECT
    TO anon, authenticated
    USING (TRUE);

DROP POLICY IF EXISTS "Authenticated admins can insert menu items" ON public.menu_items;
CREATE POLICY "Authenticated admins can insert menu items"
    ON public.menu_items
    FOR INSERT
    TO authenticated
    WITH CHECK (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

DROP POLICY IF EXISTS "Authenticated admins can update menu items" ON public.menu_items;
CREATE POLICY "Authenticated admins can update menu items"
    ON public.menu_items
    FOR UPDATE
    TO authenticated
    USING (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
    WITH CHECK (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

DROP POLICY IF EXISTS "Authenticated admins can delete menu items" ON public.menu_items;
CREATE POLICY "Authenticated admins can delete menu items"
    ON public.menu_items
    FOR DELETE
    TO authenticated
    USING (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

-- ---- orders policies ----
DROP POLICY IF EXISTS "Public can place orders" ON public.orders;
CREATE POLICY "Public can place orders"
    ON public.orders
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (
        length(trim(customer_name)) > 0
        AND length(trim(customer_phone)) > 0
        AND length(trim(delivery_address)) > 0
        AND status = 'Pending'
        AND total_amount >= 0
    );

DROP POLICY IF EXISTS "Authenticated admins can view orders" ON public.orders;
CREATE POLICY "Authenticated admins can view orders"
    ON public.orders
    FOR SELECT
    TO authenticated
    USING (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

DROP POLICY IF EXISTS "Authenticated admins can update orders" ON public.orders;
CREATE POLICY "Authenticated admins can update orders"
    ON public.orders
    FOR UPDATE
    TO authenticated
    USING (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
    WITH CHECK (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

DROP POLICY IF EXISTS "Authenticated admins can delete orders" ON public.orders;
CREATE POLICY "Authenticated admins can delete orders"
    ON public.orders
    FOR DELETE
    TO authenticated
    USING (
        ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

-- ============================================================================
-- 4. SUPABASE STORAGE BUCKET (`food-images`) & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'food-images',
    'food-images',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view food images" ON storage.objects;
CREATE POLICY "Public can view food images"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'food-images');

DROP POLICY IF EXISTS "Authenticated admins can upload food images" ON storage.objects;
CREATE POLICY "Authenticated admins can upload food images"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'food-images'
        AND ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

DROP POLICY IF EXISTS "Authenticated admins can update food images" ON storage.objects;
CREATE POLICY "Authenticated admins can update food images"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'food-images'
        AND ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    )
    WITH CHECK (
        bucket_id = 'food-images'
        AND ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );

DROP POLICY IF EXISTS "Authenticated admins can delete food images" ON storage.objects;
CREATE POLICY "Authenticated admins can delete food images"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'food-images'
        AND ((SELECT auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin'
    );
