-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Mar 04, 2026 at 03:55 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `car_rental_system`
--

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `id` int(11) NOT NULL,
  `username` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`id`, `username`, `password`, `created_at`) VALUES
(1, 'admin1', '123456', '2026-03-04 14:29:41');

-- --------------------------------------------------------

--
-- Table structure for table `bookings`
--

CREATE TABLE `bookings` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `car_id` int(11) NOT NULL,
  `rental_type` varchar(20) NOT NULL DEFAULT 'daily',
  `start_datetime` datetime DEFAULT NULL,
  `end_datetime` datetime DEFAULT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `total_price` decimal(10,2) NOT NULL,
  `payment_status` varchar(20) NOT NULL DEFAULT 'pending',
  `transaction_id` varchar(100) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'confirmed',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `bookings`
--

INSERT INTO `bookings` (`id`, `user_id`, `car_id`, `rental_type`, `start_datetime`, `end_datetime`, `start_date`, `end_date`, `total_price`, `payment_status`, `transaction_id`, `status`, `created_at`) VALUES
(1, 1, 4, 'daily', NULL, NULL, '2026-03-04', '2026-03-07', 420.00, 'pending', NULL, 'active', '2026-03-04 11:16:37'),
(2, 1, 2, 'daily', '2026-03-04 17:20:00', '2026-03-06 17:20:00', '0000-00-00', '0000-00-00', 24000.00, 'paid', 'TXN_115793104', 'active', '2026-03-04 11:50:49'),
(3, 1, 2, 'daily', '2026-03-04 17:27:00', '2026-03-13 17:27:00', '0000-00-00', '0000-00-00', 108000.00, 'paid', 'TXN_386726449', 'active', '2026-03-04 11:58:07'),
(4, 1, 2, 'daily', '2026-03-04 17:32:00', '2026-03-05 17:32:00', '0000-00-00', '0000-00-00', 12000.00, 'paid', 'TXN_47714240', 'active', '2026-03-04 12:02:23'),
(5, 1, 2, 'daily', '2026-03-04 17:57:00', '2026-03-06 17:58:00', '0000-00-00', '0000-00-00', 36000.00, 'paid', 'TXN_852257563', 'active', '2026-03-04 12:28:26'),
(6, 1, 2, 'daily', '2026-03-04 18:02:00', '2026-03-05 18:02:00', '0000-00-00', '0000-00-00', 12000.00, 'paid', 'TXN_744692937', 'active', '2026-03-04 12:33:00'),
(7, 1, 2, 'daily', '2026-03-04 18:36:00', '2026-03-05 18:36:00', '0000-00-00', '0000-00-00', 12000.00, 'paid', 'TXN_447175428', 'completed', '2026-03-04 13:07:05'),
(8, 1, 3, 'daily', '2026-03-05 18:43:00', '2026-03-12 18:43:00', '0000-00-00', '0000-00-00', 72800.00, 'paid', 'TXN_488533747', 'cancelled', '2026-03-04 13:13:42'),
(9, 1, 7, 'daily', '2026-03-04 20:11:00', '2026-03-05 20:11:00', '0000-00-00', '0000-00-00', 500.00, 'paid', 'TXN_369731559', 'completed', '2026-03-04 14:41:27');

-- --------------------------------------------------------

--
-- Table structure for table `cars`
--

CREATE TABLE `cars` (
  `id` int(11) NOT NULL,
  `car_name` varchar(100) NOT NULL,
  `brand` varchar(50) NOT NULL,
  `price_per_day` decimal(10,2) NOT NULL,
  `price_per_hour` decimal(10,2) NOT NULL DEFAULT 200.00,
  `image` varchar(255) NOT NULL,
  `availability` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `cars`
--

INSERT INTO `cars` (`id`, `car_name`, `brand`, `price_per_day`, `price_per_hour`, `image`, `availability`) VALUES
(1, 'Toyota Fortuner', 'Toyota', 6400.00, 300.00, 'https://images.unsplash.com/photo-1590362891963-8a3c5a89495b?auto=format&fit=crop&q=80&w=800', 0),
(2, 'BMW X5', 'BMW', 12000.00, 500.00, 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800', 1),
(3, 'Audi A6', 'Audi', 10400.00, 450.00, 'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?auto=format&fit=crop&q=80&w=800', 1),
(4, 'Mercedes C Class', 'Mercedes-Benz', 11200.00, 480.00, 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&q=80&w=800', 1),
(5, 'Tesla Model 3', 'Tesla', 8000.00, 350.00, 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&q=80&w=800', 1),
(7, 'Waganor', 'Maruti', 500.00, 300.00, '/car-rental-system/frontend/uploads/cars/car_1772634892_e1dfaf6c.jpg', 1);

-- --------------------------------------------------------

--
-- Table structure for table `payments`
--

CREATE TABLE `payments` (
  `id` int(11) NOT NULL,
  `booking_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_method` varchar(50) NOT NULL DEFAULT 'card',
  `transaction_id` varchar(100) NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'success',
  `paid_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payments`
--

INSERT INTO `payments` (`id`, `booking_id`, `user_id`, `amount`, `payment_method`, `transaction_id`, `status`, `paid_at`) VALUES
(1, 2, 1, 24000.00, 'card', 'TXN_115793104', 'success', '2026-03-04 11:50:49'),
(2, 3, 1, 108000.00, 'card', 'TXN_386726449', 'success', '2026-03-04 11:58:07'),
(3, 4, 1, 12000.00, 'card', 'TXN_47714240', 'success', '2026-03-04 12:02:23'),
(4, 5, 1, 36000.00, 'card', 'TXN_852257563', 'success', '2026-03-04 12:28:26'),
(5, 6, 1, 12000.00, 'card', 'TXN_744692937', 'success', '2026-03-04 12:33:00'),
(6, 7, 1, 12000.00, 'card', 'TXN_447175428', 'success', '2026-03-04 13:07:05'),
(7, 8, 1, 72800.00, 'card', 'TXN_488533747', 'success', '2026-03-04 13:13:42'),
(8, 9, 1, 500.00, 'card', 'TXN_369731559', 'success', '2026-03-04 14:41:27');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password`, `created_at`) VALUES
(1, 'Adhithyan Suresh', 'adithyansuresh3465@gmail.com', '9745378739', '$2y$10$mauQn8pQyLLjee3zYPT9a.UFrHcf3WcIuWWswCLeJdMUlkkPYhIdO', '2026-03-04 10:12:28');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `car_id` (`car_id`);

--
-- Indexes for table `cars`
--
ALTER TABLE `cars`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `payments`
--
ALTER TABLE `payments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `booking_id` (`booking_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `bookings`
--
ALTER TABLE `bookings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `cars`
--
ALTER TABLE `cars`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `payments`
--
ALTER TABLE `payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `bookings`
--
ALTER TABLE `bookings`
  ADD CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`car_id`) REFERENCES `cars` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payments`
--
ALTER TABLE `payments`
  ADD CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `payments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
