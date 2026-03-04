-- Update existing 'confirmed' bookings to 'active' status
-- Run this in phpMyAdmin after the main alter_tables.sql

USE car_rental_system;

-- Migrate confirmed → active
UPDATE bookings SET status = 'active' WHERE status = 'confirmed';

-- Add a check constraint note: valid statuses are now: active, completed, cancelled
-- (MySQL enforces this via ENUM if you want to add it, otherwise just document it)

SELECT 
    status, 
    COUNT(*) as count 
FROM bookings 
GROUP BY status;
