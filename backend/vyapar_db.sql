-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Dec 07, 2026 at 08:20 AM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `vyapar_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `bank_accounts`
--

CREATE TABLE `bank_accounts` (
  `id` int(11) NOT NULL,
  `business_id` int(11) NOT NULL,
  `account_name` varchar(150) NOT NULL,
  `account_type` enum('BANK','CASH','LOAN') DEFAULT 'BANK',
  `opening_balance` decimal(12,2) DEFAULT 0.00,
  `account_number` varchar(50) DEFAULT NULL,
  `ifsc_code` varchar(20) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `businesses`
--

CREATE TABLE `businesses` (
  `id` int(11) NOT NULL,
  `business_name` varchar(150) NOT NULL,
  `owner_name` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `gstin` varchar(20) DEFAULT NULL,
  `state` varchar(50) NOT NULL DEFAULT 'Maharashtra (27)',
  `address` text DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `whatsapp_connected` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `gst`
--

CREATE TABLE `gst` (
  `gst_id` int(11) NOT NULL,
  `gst_name` varchar(50) NOT NULL,
  `gst_rate` decimal(5,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

CREATE TABLE `invoices` (
  `id` int(11) NOT NULL,
  `business_id` int(11) NOT NULL,
  `invoice_no` varchar(50) NOT NULL,
  `customer_name` varchar(150) NOT NULL,
  `customer_phone` varchar(20) NOT NULL,
  `subtotal` decimal(12,2) NOT NULL DEFAULT 0.00,
  `tax_amount` decimal(10,2) NOT NULL DEFAULT 0.00,
  `grand_total` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `items`
--

CREATE TABLE `items` (
  `id` int(11) NOT NULL,
  `business_id` int(11) NOT NULL,
  `item_type` enum('PRODUCT','SERVICE') DEFAULT 'PRODUCT',
  `name` varchar(150) NOT NULL,
  `hsn_code` varchar(30) DEFAULT NULL,
  `unit` varchar(20) DEFAULT 'PCS',
  `category` varchar(80) DEFAULT 'General',
  `sku` varchar(50) DEFAULT NULL,
  `sale_price` decimal(10,2) DEFAULT 0.00,
  `purchase_price` decimal(10,2) DEFAULT 0.00,
  `tax_rate` decimal(5,2) DEFAULT 18.00,
  `current_stock` decimal(10,2) DEFAULT 0.00,
  `min_stock_alert` decimal(10,2) DEFAULT 5.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `m_catagory`
--

CREATE TABLE `m_catagory` (
  `ctg_id` int(11) NOT NULL,
  `catagory_name` varchar(100) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `create_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `m_party_or_customer`
--

CREATE TABLE `m_party_or_customer` (
  `party_id` int(11) NOT NULL,
  `business_id` int(11) NOT NULL,
  `partis_name` varchar(200) DEFAULT NULL,
  `type` varchar(100) DEFAULT NULL,
  `mobile_number` varchar(12) DEFAULT NULL,
  `gstno` varchar(15) DEFAULT NULL,
  `opening_balance` varchar(50) DEFAULT NULL,
  `is_edit_time` varchar(10) DEFAULT NULL COMMENT 'must b 3 time can edit to the party or customers details',
  `is_delete` tinyint(4) NOT NULL DEFAULT 0 COMMENT 'is_delete 1 that count this data is deleted',
  `create_at` datetime NOT NULL DEFAULT current_timestamp(),
  `update_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `m_state`
--

CREATE TABLE `m_state` (
  `state_id` int(11) NOT NULL,
  `state_name` varchar(100) NOT NULL,
  `state_code` char(2) NOT NULL,
  `state_type` enum('STATE','UT') NOT NULL DEFAULT 'STATE',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `m_state`
--

INSERT INTO `m_state` (`state_id`, `state_name`, `state_code`, `state_type`, `created_at`, `updated_at`) VALUES
(1, 'Jammu and Kashmir', '01', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(2, 'Himachal Pradesh', '02', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(3, 'Punjab', '03', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(4, 'Chandigarh', '04', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(5, 'Uttarakhand', '05', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(6, 'Haryana', '06', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(7, 'Delhi', '07', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(8, 'Rajasthan', '08', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(9, 'Uttar Pradesh', '09', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(10, 'Bihar', '10', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(11, 'Sikkim', '11', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(12, 'Arunachal Pradesh', '12', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(13, 'Nagaland', '13', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(14, 'Manipur', '14', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(15, 'Mizoram', '15', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(16, 'Tripura', '16', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(17, 'Meghalaya', '17', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(18, 'Assam', '18', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(19, 'West Bengal', '19', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(20, 'Jharkhand', '20', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(21, 'Odisha', '21', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(22, 'Chhattisgarh', '22', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(23, 'Madhya Pradesh', '23', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(24, 'Gujarat', '24', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(25, 'Dadra and Nagar Haveli and Daman and Diu', '26', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(26, 'Maharashtra', '27', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(27, 'Karnataka', '29', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(28, 'Goa', '30', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(29, 'Lakshadweep', '31', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(30, 'Kerala', '32', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(31, 'Tamil Nadu', '33', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(32, 'Puducherry', '34', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(33, 'Andaman and Nicobar Islands', '35', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(34, 'Telangana', '36', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(35, 'Andhra Pradesh', '37', 'STATE', '2026-12-05 12:38:26', '2026-12-05 12:38:26'),
(36, 'Ladakh', '38', 'UT', '2026-12-05 12:38:26', '2026-12-05 12:38:26');

-- --------------------------------------------------------

--
-- Table structure for table `m_unit`
--

CREATE TABLE `m_unit` (
  `unit_id` int(11) NOT NULL,
  `unit_name` varchar(100) DEFAULT NULL,
  `short_name` varchar(10) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `parties`
--

CREATE TABLE `parties` (
  `id` int(11) NOT NULL,
  `business_id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `type` enum('CUSTOMER','SUPPLIER') NOT NULL DEFAULT 'CUSTOMER',
  `phone` varchar(20) NOT NULL,
  `gstin` varchar(20) DEFAULT NULL,
  `opening_balance` decimal(12,2) DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `purchases`
--

CREATE TABLE `purchases` (
  `id` int(11) NOT NULL,
  `business_id` int(11) NOT NULL,
  `supplier_name` varchar(150) NOT NULL,
  `bill_no` varchar(50) NOT NULL,
  `item_name` varchar(150) NOT NULL,
  `qty` decimal(10,2) NOT NULL DEFAULT 1.00,
  `rate` decimal(10,2) NOT NULL DEFAULT 0.00,
  `gst_percent` decimal(5,2) DEFAULT 18.00,
  `total_amount` decimal(12,2) NOT NULL DEFAULT 0.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `services`
--

CREATE TABLE `services` (
  `service_id` int(11) NOT NULL,
  `service_name` varchar(200) DEFAULT NULL,
  `hsn_no` varchar(50) DEFAULT NULL,
  `charges` varchar(50) DEFAULT NULL,
  `gst_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stock_ledger`
--

CREATE TABLE `stock_ledger` (
  `id` int(11) NOT NULL,
  `business_id` int(11) NOT NULL,
  `item_name` varchar(150) NOT NULL,
  `party_name` varchar(150) DEFAULT NULL,
  `invoice_no` varchar(50) DEFAULT NULL,
  `change_qty` decimal(10,2) NOT NULL,
  `rate` decimal(10,2) DEFAULT 0.00,
  `transaction_type` enum('SALE','PURCHASE','ADJUSTMENT') DEFAULT 'SALE',
  `reference_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `bank_accounts`
--
ALTER TABLE `bank_accounts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `business_id` (`business_id`);

--
-- Indexes for table `businesses`
--
ALTER TABLE `businesses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- Indexes for table `gst`
--
ALTER TABLE `gst`
  ADD PRIMARY KEY (`gst_id`);

--
-- Indexes for table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`),
  ADD KEY `business_id` (`business_id`);

--
-- Indexes for table `items`
--
ALTER TABLE `items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `business_id` (`business_id`);

--
-- Indexes for table `m_catagory`
--
ALTER TABLE `m_catagory`
  ADD PRIMARY KEY (`ctg_id`);

--
-- Indexes for table `m_party_or_customer`
--
ALTER TABLE `m_party_or_customer`
  ADD PRIMARY KEY (`party_id`),
  ADD KEY `fk_party_business` (`business_id`);

--
-- Indexes for table `m_state`
--
ALTER TABLE `m_state`
  ADD PRIMARY KEY (`state_id`),
  ADD UNIQUE KEY `state_name` (`state_name`),
  ADD UNIQUE KEY `state_code` (`state_code`);

--
-- Indexes for table `m_unit`
--
ALTER TABLE `m_unit`
  ADD PRIMARY KEY (`unit_id`);

--
-- Indexes for table `parties`
--
ALTER TABLE `parties`
  ADD PRIMARY KEY (`id`),
  ADD KEY `business_id` (`business_id`);

--
-- Indexes for table `purchases`
--
ALTER TABLE `purchases`
  ADD PRIMARY KEY (`id`),
  ADD KEY `business_id` (`business_id`);

--
-- Indexes for table `services`
--
ALTER TABLE `services`
  ADD PRIMARY KEY (`service_id`),
  ADD KEY `fk_services_gst` (`gst_id`);

--
-- Indexes for table `stock_ledger`
--
ALTER TABLE `stock_ledger`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `bank_accounts`
--
ALTER TABLE `bank_accounts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `businesses`
--
ALTER TABLE `businesses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `gst`
--
ALTER TABLE `gst`
  MODIFY `gst_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `items`
--
ALTER TABLE `items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `m_catagory`
--
ALTER TABLE `m_catagory`
  MODIFY `ctg_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `m_party_or_customer`
--
ALTER TABLE `m_party_or_customer`
  MODIFY `party_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `m_state`
--
ALTER TABLE `m_state`
  MODIFY `state_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `m_unit`
--
ALTER TABLE `m_unit`
  MODIFY `unit_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `parties`
--
ALTER TABLE `parties`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `purchases`
--
ALTER TABLE `purchases`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `services`
--
ALTER TABLE `services`
  MODIFY `service_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock_ledger`
--
ALTER TABLE `stock_ledger`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `bank_accounts`
--
ALTER TABLE `bank_accounts`
  ADD CONSTRAINT `bank_accounts_ibfk_1` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `invoices`
--
ALTER TABLE `invoices`
  ADD CONSTRAINT `invoices_ibfk_1` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `items`
--
ALTER TABLE `items`
  ADD CONSTRAINT `items_ibfk_1` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `m_party_or_customer`
--
ALTER TABLE `m_party_or_customer`
  ADD CONSTRAINT `fk_party_business` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `parties`
--
ALTER TABLE `parties`
  ADD CONSTRAINT `parties_ibfk_1` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `purchases`
--
ALTER TABLE `purchases`
  ADD CONSTRAINT `purchases_ibfk_1` FOREIGN KEY (`business_id`) REFERENCES `businesses` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `services`
--
ALTER TABLE `services`
  ADD CONSTRAINT `fk_services_gst` FOREIGN KEY (`gst_id`) REFERENCES `gst` (`gst_id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
