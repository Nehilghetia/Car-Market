-- Clean install script (Optional: Uncomment to reset DB)
-- DROP TABLE IF EXISTS price_analysis CASCADE;
-- DROP TABLE IF EXISTS purchases CASCADE;
-- DROP TABLE IF EXISTS bookings CASCADE;
-- DROP TABLE IF EXISTS wishlist CASCADE;
-- DROP TABLE IF EXISTS cars CASCADE;
-- DROP TABLE IF EXISTS profiles CASCADE;

-- Profiles table (linked to auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller', 'admin')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Cars table
CREATE TABLE IF NOT EXISTS cars (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  price DECIMAL NOT NULL,
  fuel_type TEXT,
  transmission TEXT,
  mileage INTEGER,
  city TEXT,
  description TEXT,
  images TEXT[] DEFAULT '{}',
  vin TEXT,
  license_plate TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'available' CHECK (status IN ('available', 'sold', 'reserved')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Wishlist table
CREATE TABLE IF NOT EXISTS wishlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, car_id)
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
  booking_date DATE NOT NULL,
  booking_time TIME NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Purchases table
CREATE TABLE IF NOT EXISTS purchases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
  amount DECIMAL NOT NULL,
  coupon_code TEXT,
  payment_status TEXT DEFAULT 'completed' CHECK (payment_status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, coupon_code)
);

-- Price Analysis table
CREATE TABLE IF NOT EXISTS price_analysis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  car_id UUID REFERENCES cars(id) ON DELETE CASCADE,
  min_price DECIMAL,
  recommended_price DECIMAL,
  max_price DECIMAL,
  confidence_level FLOAT,
  market_trend TEXT,
  last_analyzed TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- RLS Policies
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE cars ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read all, but only update their own
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
CREATE POLICY "Users can insert their own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Cars: Everyone can view published cars, sellers can manage their own
DROP POLICY IF EXISTS "Published cars are viewable by everyone" ON cars;
CREATE POLICY "Published cars are viewable by everyone" ON cars FOR SELECT USING (is_published = true OR auth.uid() = seller_id);
DROP POLICY IF EXISTS "Sellers can manage their own cars" ON cars;
CREATE POLICY "Sellers can manage their own cars" ON cars FOR ALL USING (auth.uid() = seller_id);

-- Wishlist: Users can manage their own
DROP POLICY IF EXISTS "Users can manage their own wishlist" ON wishlist;
CREATE POLICY "Users can manage their own wishlist" ON wishlist FOR ALL USING (auth.uid() = user_id);

-- Bookings: Users can manage their own, sellers can view bookings for their cars
DROP POLICY IF EXISTS "Users can manage their own bookings" ON bookings;
CREATE POLICY "Users can manage their own bookings" ON bookings FOR ALL USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Sellers can view bookings for their cars" ON bookings;
CREATE POLICY "Sellers can view bookings for their cars" ON bookings FOR SELECT USING (EXISTS (SELECT 1 FROM cars WHERE cars.id = car_id AND cars.seller_id = auth.uid()));

-- Purchases: Users can view their own, sellers can view for their cars
DROP POLICY IF EXISTS "Users can view their own purchases" ON purchases;
CREATE POLICY "Users can view their own purchases" ON purchases FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create their own purchases" ON purchases;
CREATE POLICY "Users can create their own purchases" ON purchases FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Sellers can view purchases for their cars" ON purchases;
CREATE POLICY "Sellers can view purchases for their cars" ON purchases FOR SELECT USING (EXISTS (SELECT 1 FROM cars WHERE cars.id = car_id AND cars.seller_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check and create trigger
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created') THEN
        CREATE TRIGGER on_auth_user_created
          AFTER INSERT ON auth.users
          FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
    END IF;
END $$;

-- Trigger to update car status after purchase
CREATE OR REPLACE FUNCTION public.handle_new_purchase()
RETURNS trigger AS $$
BEGIN
  IF new.payment_status = 'completed' THEN
    UPDATE public.cars
    SET status = 'sold'
    WHERE id = new.car_id;
  END IF;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Check and create trigger
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'on_purchase_completed') THEN
        CREATE TRIGGER on_purchase_completed
          AFTER INSERT OR UPDATE ON public.purchases
          FOR EACH ROW EXECUTE FUNCTION public.handle_new_purchase();
    END IF;
END $$;

-- SEED DATA (Optional, but useful for testing)
-- Note: Replace seller_id with actual user ID if testing RLS as a specific user.
INSERT INTO public.cars (make, model, year, price, fuel_type, transmission, mileage, city, description, is_published)
VALUES 
('Tesla', 'Model S Plaid', 2023, 8990000, 'Electric', 'Automatic', 1200, 'San Francisco', 'Quickest accelerating car in production. 1,020 hp.', true),
('BMW', 'M4 Competition', 2022, 7500000, 'Petrol', 'Automatic', 5600, 'New York', 'Frozen Portimao Blue. Perfect condition.', true),
('Audi', 'RS e-tron GT', 2023, 11000000, 'Electric', 'Automatic', 800, 'Miami', 'The future of grand touring. Carbon fiber roof.', true),
('Porsche', '911 Carrera S', 2021, 11500000, 'Petrol', 'Automatic', 12000, 'Los Angeles', 'Guards Red. Sport Chrono Package included.', true),
('Mercedes-Benz', 'EQS 580', 2023, 12500000, 'Electric', 'Automatic', 200, 'Aptos', 'Hyperscreen interior. Luxury redefined.', true),
('Lexus', 'LC 500 h', 2022, 9500000, 'Hybrid', 'Automatic', 3400, 'Houston', 'Structural Blue exterior. V6 multi-stage hybrid.', true),
('Ford', 'Mustang Mach-E GT', 2022, 5900000, 'Electric', 'Automatic', 8900, 'Chicago', 'Grabber Blue. Performance Edition.', true),
('Toyota', 'Supra MK5', 2021, 5200000, 'Petrol', 'Automatic', 15000, 'Seattle', 'Tuned and track ready. Renaissance Red.', true)
ON CONFLICT DO NOTHING;

-- Add sample price suggestions for the above cars
INSERT INTO public.price_analysis (car_id, min_price, recommended_price, max_price, confidence_level, market_trend)
SELECT id, price * 0.95, price, price * 1.05, 0.94, 'Rising' FROM public.cars
ON CONFLICT DO NOTHING;

-- STORAGE PROTOCOL: 'car-images' Bucket configuration
-- Run this in the Supabase SQL Editor to enable image uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('car-images', 'car-images', true)
ON CONFLICT (id) DO NOTHING;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Upload" ON storage.objects;
DROP POLICY IF EXISTS "Owner Management" ON storage.objects;

-- 1. Allow public access to read images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'car-images' );

-- 2. Allow authenticated users to upload images
CREATE POLICY "Authenticated Upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'car-images' 
  AND auth.role() = 'authenticated'
);

-- 3. Allow users to manage their own uploads
CREATE POLICY "Owner Management"
ON storage.objects FOR ALL
USING ( bucket_id = 'car-images' AND auth.uid() = owner );

