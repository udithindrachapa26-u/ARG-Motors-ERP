-- Run this in your Supabase SQL Editor if you want to persist payment_method in your database:
ALTER TABLE sales ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'Cash';
