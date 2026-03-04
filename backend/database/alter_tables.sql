USE `car_rental_system`;

-- =====================================================
-- STEP 1: Fix cars table - add price_per_hour if missing
-- =====================================================
ALTER TABLE `cars` 
    ADD COLUMN IF NOT EXISTS `price_per_hour` decimal(10,2) NOT NULL DEFAULT 200.00 AFTER `price_per_day`;

-- Update daily prices to INR
UPDATE `cars` SET `price_per_day` = 6400.00 WHERE `car_name` = 'Toyota Fortuner';
UPDATE `cars` SET `price_per_day` = 12000.00 WHERE `car_name` = 'BMW X5';
UPDATE `cars` SET `price_per_day` = 10400.00 WHERE `car_name` = 'Audi A6';
UPDATE `cars` SET `price_per_day` = 11200.00 WHERE `car_name` = 'Mercedes C Class';
UPDATE `cars` SET `price_per_day` = 8000.00 WHERE `car_name` = 'Tesla Model 3';

-- =====================================================
-- STEP 2: Fix bookings table - add missing columns
-- =====================================================
ALTER TABLE `bookings`
    ADD COLUMN IF NOT EXISTS `rental_type` varchar(20) NOT NULL DEFAULT 'daily' AFTER `car_id`,
    ADD COLUMN IF NOT EXISTS `payment_status` varchar(20) NOT NULL DEFAULT 'pending' AFTER `total_price`,
    ADD COLUMN IF NOT EXISTS `transaction_id` varchar(100) DEFAULT NULL AFTER `payment_status`;

-- If start_date / end_date exist as DATE columns, add new datetime ones
ALTER TABLE `bookings`
    ADD COLUMN IF NOT EXISTS `start_datetime` datetime AFTER `rental_type`,
    ADD COLUMN IF NOT EXISTS `end_datetime` datetime AFTER `start_datetime`;

-- =====================================================
-- STEP 3: Create payments table
-- =====================================================
-- The payments table stores each payment transaction separately.
-- booking_id links to the bookings table.
-- amount is the total paid in INR.
-- payment_method is how they paid (card, upi, wallet).
-- transaction_id is a unique code like TXN_827364 generated per payment.
-- status tracks if the payment succeeded or failed.
-- paid_at records the exact timestamp the payment happened.
CREATE TABLE IF NOT EXISTS `payments` (
    `id` int(11) NOT NULL AUTO_INCREMENT,
    `booking_id` int(11) NOT NULL,
    `user_id` int(11) NOT NULL,
    `amount` decimal(10,2) NOT NULL,
    `payment_method` varchar(50) NOT NULL DEFAULT 'card',
    `transaction_id` varchar(100) NOT NULL,
    `status` varchar(20) NOT NULL DEFAULT 'success',
    `paid_at` timestamp NOT NULL DEFAULT current_timestamp(),
    PRIMARY KEY (`id`),
    FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
