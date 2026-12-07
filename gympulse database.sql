-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 07, 2026 at 07:30 PM
-- Server version: 10.11.16-MariaDB
-- PHP Version: 8.5.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `gympulse`
--

-- --------------------------------------------------------

--
-- Table structure for table `members`
--

CREATE TABLE `members` (
  `id_member` int(11) NOT NULL,
  `name_full` varchar(100) NOT NULL CHECK (char_length(trim(`name_full`)) >= 2),
  `phone` varchar(20) NOT NULL CHECK (trim(`phone`) <> ''),
  `join_date` date NOT NULL,
  `expiry_date` date DEFAULT NULL,
  `status` varchar(9) NOT NULL DEFAULT 'Expired' CHECK (`status` in ('Active','Expired','Frozen','Cancelled'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- --------------------------------------------------------

--
-- Table structure for table `plans`
--

CREATE TABLE `plans` (
  `id_plan` int(11) NOT NULL,
  `name_plan` varchar(80) NOT NULL CHECK (trim(`name_plan`) <> ''),
  `duration_days` int(11) NOT NULL CHECK (`duration_days` > 0),
  `price_amount` decimal(10,2) NOT NULL CHECK (`price_amount` >= 0),
  `status` varchar(8) NOT NULL DEFAULT 'Active' CHECK (`status` in ('Active','Inactive'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

-- --------------------------------------------------------

--
-- Table structure for table `subscriptions`
--

CREATE TABLE `subscriptions` (
  `id_sub` int(11) NOT NULL,
  `id_member` int(11) NOT NULL,
  `id_plan` int(11) NOT NULL,
  `id_user` int(11) NOT NULL,
  `type` varchar(7) NOT NULL CHECK (`type` in ('New','Renewal','Freeze','Cancel')),
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `amount_paid` decimal(10,2) NOT NULL CHECK (`amount_paid` >= 0),
  `status` varchar(9) NOT NULL CHECK (`status` in ('Active','Expired','Frozen','Cancelled')),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id_user` int(11) NOT NULL,
  `name_full` varchar(100) NOT NULL CHECK (char_length(trim(`name_full`)) >= 2),
  `username` varchar(60) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL CHECK (cast(`username` as char charset binary) = cast(trim(`username`) as char charset binary) and char_length(`username`) >= 3),
  `password` varchar(255) NOT NULL CHECK (char_length(`password`) > 0),
  `role` varchar(5) NOT NULL DEFAULT 'User' CHECK (`role` in ('Admin','User'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id_user`, `name_full`, `username`, `password`, `role`) VALUES
(1, 'GymPulse Admin', 'gymadmin', '$2y$12$h8OKW4HdcI5K0WXmAlf4VuFuOmE6e5J/ChyX6fbvXPJxNVfv31puW', 'Admin');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `members`
--
ALTER TABLE `members`
  ADD PRIMARY KEY (`id_member`);

--
-- Indexes for table `plans`
--
ALTER TABLE `plans`
  ADD PRIMARY KEY (`id_plan`);

--
-- Indexes for table `subscriptions`
--
ALTER TABLE `subscriptions`
  ADD PRIMARY KEY (`id_sub`),
  ADD KEY `subscriptions_member_history_idx` (`id_member`,`id_sub`),
  ADD KEY `subscriptions_plan_idx` (`id_plan`),
  ADD KEY `subscriptions_user_idx` (`id_user`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id_user`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `members`
--
ALTER TABLE `members`
  MODIFY `id_member` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `plans`
--
ALTER TABLE `plans`
  MODIFY `id_plan` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `subscriptions`
--
ALTER TABLE `subscriptions`
  MODIFY `id_sub` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id_user` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `subscriptions`
--
ALTER TABLE `subscriptions`
  ADD CONSTRAINT `subscriptions_member_fk` FOREIGN KEY (`id_member`) REFERENCES `members` (`id_member`),
  ADD CONSTRAINT `subscriptions_plan_fk` FOREIGN KEY (`id_plan`) REFERENCES `plans` (`id_plan`),
  ADD CONSTRAINT `subscriptions_user_fk` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
