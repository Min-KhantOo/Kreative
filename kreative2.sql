-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 17, 2026 at 08:39 AM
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
-- Database: `kreative2`
--

-- --------------------------------------------------------

--
-- Table structure for table `artistplanorder`
--

CREATE TABLE `artistplanorder` (
  `id` varchar(191) NOT NULL,
  `orderNumber` varchar(50) NOT NULL,
  `planId` varchar(32) NOT NULL,
  `planLabel` varchar(120) NOT NULL,
  `featureSlots` int(11) NOT NULL,
  `includesVerification` tinyint(1) NOT NULL DEFAULT 0,
  `amountMmK` int(11) NOT NULL,
  `status` enum('PENDING_PAYMENT','PAYMENT_REVIEW','CONFIRMED','CANCELLED') NOT NULL DEFAULT 'PENDING_PAYMENT',
  `paymentScreenshotUrl` varchar(1000) DEFAULT NULL,
  `paymentReference` varchar(255) DEFAULT NULL,
  `adminNote` text DEFAULT NULL,
  `confirmedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `userId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `artwork`
--

CREATE TABLE `artwork` (
  `id` varchar(191) NOT NULL,
  `title` varchar(255) NOT NULL,
  `description` text NOT NULL,
  `medium` varchar(100) NOT NULL,
  `dimensions` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `imageUrl` varchar(1000) NOT NULL,
  `images` text NOT NULL,
  `status` enum('AVAILABLE','RESERVED','SOLD') NOT NULL DEFAULT 'AVAILABLE',
  `category` enum('WATER_COLOR','OIL_PAINTING','ACRYLIC_PAINTING','INK_PAINTING','PASTEL_PAINTING','TRADITIONAL_PAINTING','MIXED_MEDIA_PAINTING') NOT NULL DEFAULT 'OIL_PAINTING',
  `artStyle` varchar(255) DEFAULT NULL,
  `tags` text DEFAULT NULL,
  `year` int(11) DEFAULT NULL,
  `viewCount` int(11) NOT NULL DEFAULT 0,
  `avgRating` double NOT NULL DEFAULT 0,
  `ratingCount` int(11) NOT NULL DEFAULT 0,
  `featured` tinyint(1) NOT NULL DEFAULT 0,
  `featureRequested` tinyint(1) NOT NULL DEFAULT 0,
  `featureIsPaid` tinyint(1) NOT NULL DEFAULT 0,
  `featureNote` text DEFAULT NULL,
  `featureReviewedAt` datetime(3) DEFAULT NULL,
  `featureReviewedBy` varchar(255) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `artistId` varchar(191) NOT NULL,
  `featureUsesCredit` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `artwork`
--

INSERT INTO `artwork` (`id`, `title`, `description`, `medium`, `dimensions`, `price`, `imageUrl`, `images`, `status`, `category`, `artStyle`, `tags`, `year`, `viewCount`, `avgRating`, `ratingCount`, `featured`, `featureRequested`, `featureIsPaid`, `featureNote`, `featureReviewedAt`, `featureReviewedBy`, `createdAt`, `updatedAt`, `artistId`, `featureUsesCredit`) VALUES
('cmp2la1i30006qp96bmasdsal', 'Study after Van Gogh — The Starry Night', 'A studio study after Van Gogh’s The Starry Night (1889)—the restless sky over a sleeping village, blues and yellows pushed until they almost vibrate. Oil on linen; post-impressionist motion for a wall that wants energy rather than a tame postcard.', 'Oil on linen', '24\" × 30\"', 385000.00, 'https://upload.wikimedia.org/wikipedia/commons/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/e/ea/Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg\"]', 'AVAILABLE', 'OIL_PAINTING', 'Post-Impressionist (after masterwork)', '[\"oil\",\"van gogh\",\"starry night\",\"study\"]', 2024, 1, 0, 0, 1, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.307', '2026-05-13 12:21:46.111', 'cmp2l8tsz0001w9123ushw2pv', 0),
('cmp2la1i80008qp96sv8q0d6t', 'Study after Van Gogh — Almond blossom', 'Almond branches flowering against an open sky—after Van Gogh’s late canvas celebrating new life. Acrylic on canvas; crisp whites and turquoise, generous scale, optimistic without being sweet.', 'Acrylic on canvas', '30\" × 40\"', 195000.00, 'https://upload.wikimedia.org/wikipedia/commons/6/68/Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/6/68/Vincent_van_Gogh_-_Almond_blossom_-_Google_Art_Project.jpg\"]', 'AVAILABLE', 'ACRYLIC_PAINTING', 'Post-Impressionist (after masterwork)', '[\"acrylic\",\"van gogh\",\"almond blossom\",\"study\"]', 2024, 1, 0, 0, 0, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.313', '2026-05-13 12:24:02.102', 'cmp2l8tsz0001w9123ushw2pv', 0),
('cmp2la1ie000aqp96rmr43iv1', 'Study after Mondrian — Composition II', 'Primary red, blue, and yellow locked in by black lines—after Mondrian’s 1930 composition. Acrylic on wood panel; calm, exact, and utterly modern.', 'Acrylic on wood panel', '20\" × 28\"', 110000.00, 'https://upload.wikimedia.org/wikipedia/commons/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/a/a4/Piet_Mondriaan%2C_1930_-_Mondrian_Composition_II_in_Red%2C_Blue%2C_and_Yellow.jpg\"]', 'AVAILABLE', 'ACRYLIC_PAINTING', 'Geometric abstraction', '[\"geometric\",\"primary\",\"panel\"]', 2023, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.318', '2026-05-12 12:10:41.318', 'cmp2l8tsz0001w9123ushw2pv', 0),
('cmp2la1ii000cqp961c5t8pvg', 'Study after Monet — Water lilies', 'Pond surface, lilies, and sky melting together—after Monet’s Giverny studies. Watercolor on paper; soft reflections and quiet color for a room that likes breathing room.', 'Water color on paper', '14\" × 20\"', 78000.00, 'https://upload.wikimedia.org/wikipedia/commons/6/65/Claude_Monet_-_Waterlilies_-_Google_Art_Project_%28vAGI5qXsGEMS2A%29.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/6/65/Claude_Monet_-_Waterlilies_-_Google_Art_Project_%28vAGI5qXsGEMS2A%29.jpg\"]', 'AVAILABLE', 'WATER_COLOR', 'Impressionist', '[\"watercolor\",\"pond\",\"reflection\"]', 2024, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.323', '2026-05-12 12:10:41.323', 'cmp2l8tsz0001w9123ushw2pv', 0),
('cmp2la1im000eqp96vmri52m4', 'Study after Kandinsky — Jaune-Rouge-Bleu', 'Large planes of yellow, red, and blue—after Kandinsky’s Jaune-Rouge-Bleu, where color leads and the canvas becomes its own subject. Oil and cold wax on linen.', 'Oil and cold wax on linen', '36\" × 36\"', 595000.00, 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Kandinsky_-_Jaune_Rouge_Bleu.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/a/a6/Kandinsky_-_Jaune_Rouge_Bleu.jpg\"]', 'AVAILABLE', 'OIL_PAINTING', 'Abstract expressionism', '[\"oil\",\"abstract\",\"color\"]', 2023, 3, 0, 0, 1, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.326', '2026-05-13 02:00:10.973', 'cmp2l8u4u0002w912ipdrfdxs', 0),
('cmp2la1ip000gqp96hxygc0aj', 'Study after Pissarro — Auvers road', 'Country lane and trees in open air—after Pissarro’s Landscape near Pontoise, The Auvers Road (1881). Oil on linen; honest daylight and a sense of middle distance.', 'Oil on linen', '18\" × 24\"', 235000.00, 'https://upload.wikimedia.org/wikipedia/commons/b/b1/Camille_Pissarro_-_Landscape_near_Pontoise%2C_the_Auvers_Road%2C_1881_-_Google_Art_Project.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/b/b1/Camille_Pissarro_-_Landscape_near_Pontoise%2C_the_Auvers_Road%2C_1881_-_Google_Art_Project.jpg\"]', 'AVAILABLE', 'OIL_PAINTING', 'Plein air', '[\"oil\",\"landscape\",\"pissarro\",\"study\"]', 2024, 0, 0, 0, 0, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.329', '2026-05-12 12:10:41.329', 'cmp2l8u4u0002w912ipdrfdxs', 0),
('cmp2la1it000iqp96kg8wc3me', 'Study after Degas — The Star', 'A dancer held mid-gesture—after Degas’s The Star, pastel softness and stage light without sentimentality. Pastel on paper for anyone who collects movement and line.', 'Pastel on paper', '12\" × 16\"', 92000.00, 'https://upload.wikimedia.org/wikipedia/commons/f/fb/Edgar_Degas_-_The_Star_-_Google_Art_Project.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/f/fb/Edgar_Degas_-_The_Star_-_Google_Art_Project.jpg\"]', 'RESERVED', 'PASTEL_PAINTING', 'Figurative', '[\"pastel\",\"dance\",\"figure\"]', 2024, 2, 0, 0, 0, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.334', '2026-05-13 00:41:51.259', 'cmp2l8u4u0002w912ipdrfdxs', 0),
('cmp2la1ix000kqp96590c3zme', 'Study after Zheng Xie — Orchids and bamboo', 'Orchids and bamboo in the scholar-painter manner—after Zheng Xie’s scroll tradition: space between strokes, restraint with life. Ink on rice paper.', 'Ink on rice paper', '11\" × 18\"', 68000.00, 'https://upload.wikimedia.org/wikipedia/commons/4/47/Zheng_Xie_-_Orchids_and_Bamboo_-_1981.285.7_-_Metropolitan_Museum_of_Art.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/4/47/Zheng_Xie_-_Orchids_and_Bamboo_-_1981.285.7_-_Metropolitan_Museum_of_Art.jpg\"]', 'SOLD', 'INK_PAINTING', 'Ink wash', '[\"ink\",\"bamboo\",\"orchid\"]', 2023, 3, 0, 0, 0, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.337', '2026-05-13 12:57:56.201', 'cmp2l8u4u0002w912ipdrfdxs', 0),
('cmp2la1j0000mqp96ok72ie3b', 'Study after Klimt — The Kiss', 'Patterned gold and a folded embrace—after Klimt’s The Kiss. Traditional pigments on panel; decorative warmth with a private, timeless mood.', 'Traditional pigments on panel', '16\" × 20\"', 210000.00, 'https://upload.wikimedia.org/wikipedia/commons/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/4/40/The_Kiss_-_Gustav_Klimt_-_Google_Cultural_Institute.jpg\"]', 'AVAILABLE', 'TRADITIONAL_PAINTING', 'Decorative', '[\"traditional\",\"gold\",\"panel\"]', 2023, 2, 0, 0, 0, 0, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.340', '2026-05-13 12:31:19.242', 'cmp2l8ued0003w9125qfdpcqv', 0),
('cmp2la1j3000oqp9608l63lol', 'Study after Van Gogh — The Potato Eaters', 'After Van Gogh’s The Potato Eaters (1885)—peasants around a rough table under lamplight, faces carved out of shadow and earth tones. Mixed media on cotton. This is the Nuenen supper he fought to paint—raw hunger and dignity, not a tidy “family dinner” stock scene.', 'Mixed media on cotton', '14\" × 22\"', 128000.00, 'https://upload.wikimedia.org/wikipedia/commons/1/12/Vincent_van_Gogh_-_The_potato_eaters_-_Google_Art_Project.jpg', '[\"https://upload.wikimedia.org/wikipedia/commons/1/12/Vincent_van_Gogh_-_The_potato_eaters_-_Google_Art_Project.jpg\"]', 'RESERVED', 'MIXED_MEDIA_PAINTING', 'Figurative', '[\"mixed media\",\"van gogh\",\"potato eaters\",\"study\"]', 2023, 2, 0, 0, 0, 1, 0, NULL, NULL, NULL, '2026-05-12 12:10:41.344', '2026-05-13 00:41:51.252', 'cmp2l8ued0003w9125qfdpcqv', 0);

-- --------------------------------------------------------

--
-- Table structure for table `auditlog`
--

CREATE TABLE `auditlog` (
  `id` varchar(191) NOT NULL,
  `action` varchar(100) NOT NULL,
  `actor` varchar(255) NOT NULL,
  `note` text DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `orderId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `auditlog`
--

INSERT INTO `auditlog` (`id`, `action`, `actor`, `note`, `createdAt`, `orderId`) VALUES
('cmp41xc6o000m13i86yvzsyr0', 'Payment screenshot submitted', 'Ko Oo', NULL, '2026-05-13 12:44:28.272', 'cmp41q73s000d13i8sjbhq3p9'),
('cmp422tz0000s13i86k6dsjhn', 'Payment APPROVED', 'Kreative Admin', '', '2026-05-13 12:48:44.604', 'cmp41q73s000d13i8sjbhq3p9'),
('cmp42a8hn000y13i8o6oz9wff', 'Artist shipment: Study after Zheng Xie — Orchids and bamboo', 'Pyae Sone Aung', 'City Express · RX-MM-99821 · proof uploaded', '2026-05-13 12:54:30.011', 'cmp41q73s000d13i8sjbhq3p9'),
('cmp42ene4001413i8p7em0ob7', 'Marked PAID_TO_ARTIST', 'Kreative Admin', 'have a nice day', '2026-05-13 12:57:55.948', 'cmp41q73s000d13i8sjbhq3p9'),
('cmp42enod001713i8iwh00evl', 'Order auto-completed (all delivery proofs on file)', 'System', 'Buyer notified — no separate receipt step required.', '2026-05-13 12:57:56.317', 'cmp41q73s000d13i8sjbhq3p9');

-- --------------------------------------------------------

--
-- Table structure for table `block`
--

CREATE TABLE `block` (
  `id` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `blockedById` varchar(191) NOT NULL,
  `blockedUserId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cart`
--

CREATE TABLE `cart` (
  `id` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `userId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cartitem`
--

CREATE TABLE `cartitem` (
  `id` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `cartId` varchar(191) NOT NULL,
  `artworkId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `comment`
--

CREATE TABLE `comment` (
  `id` varchar(191) NOT NULL,
  `body` text NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `userId` varchar(191) NOT NULL,
  `artworkId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `favorite`
--

CREATE TABLE `favorite` (
  `id` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `userId` varchar(191) NOT NULL,
  `artworkId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `like`
--

CREATE TABLE `like` (
  `id` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `userId` varchar(191) NOT NULL,
  `artworkId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `message`
--

CREATE TABLE `message` (
  `id` varchar(191) NOT NULL,
  `content` text NOT NULL,
  `read` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `senderId` varchar(191) NOT NULL,
  `receiverId` varchar(191) NOT NULL,
  `artworkId` varchar(191) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notification`
--

CREATE TABLE `notification` (
  `id` varchar(191) NOT NULL,
  `type` enum('ORDER_NEW','ORDER_PAYMENT','ORDER_APPROVED','ORDER_PAID','ORDER_COMPLETED','MESSAGE_NEW','REVIEW_NEW','REPORT_ACTION','FEATURE_APPROVED','FEATURE_REJECTED','SYSTEM') NOT NULL,
  `title` varchar(255) NOT NULL,
  `body` text NOT NULL,
  `link` varchar(500) DEFAULT NULL,
  `read` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `userId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notification`
--

INSERT INTO `notification` (`id`, `type`, `title`, `body`, `link`, `read`, `createdAt`, `userId`) VALUES
('cmp2l8uqv000pw912acpg3rgs', 'SYSTEM', 'Welcome, Nilar!', 'Your verified artist profile is live. Upload more paintings to reach collectors.', '/dashboard/artworks/new', 1, '2026-05-12 12:09:45.896', 'cmp2l8tsz0001w9123ushw2pv'),
('cmp2l8uqv000qw912uj0t6ygg', 'SYSTEM', 'Welcome, Khin Sandar!', 'Your artist profile is live. Complete your profile to apply for verification.', '/dashboard/settings', 0, '2026-05-12 12:09:45.896', 'cmp2l8ued0003w9125qfdpcqv'),
('cmp2l8uqv000rw9120yrvlfy9', 'SYSTEM', 'Welcome to Kreative!', 'Browse original Myanmar paintings and save favourites.', '/shop', 0, '2026-05-12 12:09:45.896', 'cmp2l8uo70004w912qvmxei57'),
('cmp2la1ja000pqp96g4xlc8oa', 'SYSTEM', 'Welcome, Nilar!', 'Your verified artist profile is live. Upload more paintings to reach collectors.', '/dashboard/artworks/new', 1, '2026-05-12 12:10:41.350', 'cmp2l8tsz0001w9123ushw2pv'),
('cmp2la1ja000qqp96u6sqxwnh', 'SYSTEM', 'Welcome, Khin Sandar!', 'Your artist profile is live. Complete your profile to apply for verification.', '/dashboard/settings', 0, '2026-05-12 12:10:41.350', 'cmp2l8ued0003w9125qfdpcqv'),
('cmp2la1ja000rqp96qlipbf6b', 'SYSTEM', 'Welcome to Kreative!', 'Browse original Myanmar paintings and save favourites.', '/shop', 0, '2026-05-12 12:10:41.350', 'cmp2l8uo70004w912qvmxei57'),
('cmp3c41pi000i69p2566xq5r9', 'ORDER_NEW', 'New multi-item order!', 'Hnin Wai Cho ordered 1 work(s): Study after Degas — The Star. Awaiting payment verification.', '/dashboard/orders', 0, '2026-05-13 00:41:51.270', 'cmp2l8u4u0002w912ipdrfdxs'),
('cmp3c41pp000k69p2arrlsg5h', 'ORDER_NEW', 'New multi-item order!', 'Hnin Wai Cho ordered 1 work(s): Study after Van Gogh — The Potato Eaters. Awaiting payment verification.', '/dashboard/orders', 0, '2026-05-13 00:41:51.277', 'cmp2l8ued0003w9125qfdpcqv'),
('cmp3c41pw000m69p28xsybklv', 'ORDER_PAYMENT', 'Cart order placed', 'Your order (2 paintings) is pending payment. Total 220000. Scan the QR to pay.', '/dashboard/orders', 0, '2026-05-13 00:41:51.284', 'cmp2l8uo70004w912qvmxei57'),
('cmp40x1lt000213i8jqjbmmev', 'SYSTEM', 'Welcome to Kreative, Ko!', 'Browse our collection and save artworks you love.', '/shop', 0, '2026-05-13 12:16:14.945', 'cmp40x1la000013i83wloryq3'),
('cmp41q74h000g13i8jrr8hxue', 'ORDER_NEW', 'New Order!', 'Ko Oo ordered 1 work(s): Study after Zheng Xie — Orchids and bamboo. Awaiting payment verification.', '/dashboard/orders', 0, '2026-05-13 12:38:55.121', 'cmp2l8u4u0002w912ipdrfdxs'),
('cmp41q74o000i13i8zukqyywk', 'ORDER_PAYMENT', 'Order Placed', 'Your order for \"Study after Zheng Xie — Orchids and bamboo\" is pending payment. Scan the QR code to pay.', '/dashboard/orders', 0, '2026-05-13 12:38:55.128', 'cmp40x1la000013i83wloryq3'),
('cmp41xc74000o13i87yqyy9g4', 'ORDER_PAYMENT', 'Payment Submitted', 'Payment for order KRV-2026-3016 (Study after Zheng Xie — Orchids and bamboo) is under admin review.', '/dashboard/orders', 0, '2026-05-13 12:44:28.288', 'cmp2l8u4u0002w912ipdrfdxs'),
('cmp41xc7r000q13i8ugkdos3i', 'ORDER_PAYMENT', 'Payment Submitted', 'Your payment receipt is under review. We will notify you once confirmed.', '/dashboard/orders', 0, '2026-05-13 12:44:28.311', 'cmp40x1la000013i83wloryq3'),
('cmp422u1j000u13i8vjdcum11', 'ORDER_APPROVED', 'Payment Approved!', 'Your payment for Study after Zheng Xie — Orchids and bamboo is verified. The artist(s) will ship soon.', '/dashboard/orders', 0, '2026-05-13 12:48:44.695', 'cmp40x1la000013i83wloryq3'),
('cmp422u3o000w13i898gwclkd', 'ORDER_APPROVED', 'Ship the Artwork', 'Payment for Study after Zheng Xie — Orchids and bamboo confirmed. Please ship to Ko Oo.', '/dashboard/orders', 0, '2026-05-13 12:48:44.772', 'cmp2l8u4u0002w912ipdrfdxs'),
('cmp42a8hw001013i8abxw2ozz', 'SYSTEM', 'Your artwork has shipped', '\"Study after Zheng Xie — Orchids and bamboo\" — City Express RX-MM-99821. Order KRV-2026-3016.', '/dashboard/orders', 0, '2026-05-13 12:54:30.021', 'cmp40x1la000013i83wloryq3'),
('cmp42enc6001213i84b3tnc9c', 'ORDER_PAID', 'Payout Sent!', 'Payout for \"Study after Zheng Xie — Orchids and bamboo\" in order KRV-2026-3016 has been sent.', '/dashboard/orders', 0, '2026-05-13 12:57:55.878', 'cmp2l8u4u0002w912ipdrfdxs'),
('cmp42enpd001913i84vhsq509', 'ORDER_COMPLETED', 'Your order is complete', 'Study after Zheng Xie — Orchids and bamboo — tracking: City Express RX-MM-99821. Enjoy your artwork!', '/dashboard/orders', 0, '2026-05-13 12:57:56.353', 'cmp40x1la000013i83wloryq3'),
('cmp42enqn001b13i8qz0o7po2', 'ORDER_COMPLETED', 'Sale completed', 'Order KRV-2026-3016 is closed after delivery confirmation.', '/dashboard/orders', 0, '2026-05-13 12:57:56.399', 'cmp2l8u4u0002w912ipdrfdxs');

-- --------------------------------------------------------

--
-- Table structure for table `order`
--

CREATE TABLE `order` (
  `id` varchar(191) NOT NULL,
  `orderNumber` varchar(50) NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `platformFee` decimal(10,2) NOT NULL DEFAULT 0.00,
  `artistPayout` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('PENDING_PAYMENT','PAYMENT_REVIEW','APPROVED','PAID_TO_ARTIST','COMPLETED','CANCELLED') NOT NULL DEFAULT 'PENDING_PAYMENT',
  `shippingName` varchar(255) DEFAULT NULL,
  `shippingEmail` varchar(255) DEFAULT NULL,
  `shippingAddress` text DEFAULT NULL,
  `shippingCity` varchar(100) DEFAULT NULL,
  `shippingCountry` varchar(100) DEFAULT NULL,
  `shippingPhone` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `adminNotes` text DEFAULT NULL,
  `trackingNumber` varchar(255) DEFAULT NULL,
  `shippingCarrier` varchar(100) DEFAULT NULL,
  `approvedAt` datetime(3) DEFAULT NULL,
  `shippedAt` datetime(3) DEFAULT NULL,
  `paidToArtistAt` datetime(3) DEFAULT NULL,
  `collectorReceivedAt` datetime(3) DEFAULT NULL,
  `completedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `collectorId` varchar(191) NOT NULL,
  `artworkId` varchar(191) DEFAULT NULL,
  `deliveryProofName` varchar(255) DEFAULT NULL,
  `deliveryProofUrl` varchar(1000) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order`
--

INSERT INTO `order` (`id`, `orderNumber`, `amount`, `platformFee`, `artistPayout`, `status`, `shippingName`, `shippingEmail`, `shippingAddress`, `shippingCity`, `shippingCountry`, `shippingPhone`, `notes`, `adminNotes`, `trackingNumber`, `shippingCarrier`, `approvedAt`, `shippedAt`, `paidToArtistAt`, `collectorReceivedAt`, `completedAt`, `createdAt`, `updatedAt`, `collectorId`, `artworkId`, `deliveryProofName`, `deliveryProofUrl`) VALUES
('cmp3c41oj000e69p2o4sss3de', 'KRV-2026-8449', 220000.00, 33000.00, 187000.00, 'PENDING_PAYMENT', 'Hnin Wai Cho', 'collector@kreative.mm', 'fh35n kjnfksd', 'mandalay', 'Myanmar', '09256922523', 'fmlkwenfj', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '2026-05-13 00:41:51.235', '2026-05-13 00:41:51.235', 'cmp2l8uo70004w912qvmxei57', 'cmp2la1it000iqp96kg8wc3me', NULL, NULL),
('cmp41q73s000d13i8sjbhq3p9', 'KRV-2026-3016', 68000.00, 10200.00, 57800.00, 'COMPLETED', 'Ko Oo', 'ko.oo@gmail.com', '81*82, Maharaungmyae', 'Mandalay', 'Myanmar', '09123456789', 'Myanmar\nNote: Double layer packaging', NULL, NULL, NULL, '2026-05-13 12:48:44.106', NULL, '2026-05-13 12:57:54.189', '2026-05-13 12:57:56.080', '2026-05-13 12:57:56.080', '2026-05-13 12:38:55.096', '2026-05-13 12:57:56.118', 'cmp40x1la000013i83wloryq3', 'cmp2la1ix000kqp96590c3zme', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `orderitem`
--

CREATE TABLE `orderitem` (
  `id` varchar(191) NOT NULL,
  `lineAmount` decimal(10,2) NOT NULL,
  `linePlatformFee` decimal(10,2) NOT NULL,
  `lineArtistPayout` decimal(10,2) NOT NULL,
  `trackingNumber` varchar(255) DEFAULT NULL,
  `shippingCarrier` varchar(100) DEFAULT NULL,
  `deliveryProofUrl` varchar(1000) DEFAULT NULL,
  `deliveryProofName` varchar(255) DEFAULT NULL,
  `shippedAt` datetime(3) DEFAULT NULL,
  `paidToArtistAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `orderId` varchar(191) NOT NULL,
  `artworkId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `orderitem`
--

INSERT INTO `orderitem` (`id`, `lineAmount`, `linePlatformFee`, `lineArtistPayout`, `trackingNumber`, `shippingCarrier`, `deliveryProofUrl`, `deliveryProofName`, `shippedAt`, `paidToArtistAt`, `createdAt`, `updatedAt`, `orderId`, `artworkId`) VALUES
('cmp3c41or000f69p23ynq94cs', 92000.00, 13800.00, 78200.00, NULL, NULL, NULL, NULL, NULL, NULL, '2026-05-13 00:41:51.243', '2026-05-13 00:41:51.243', 'cmp3c41oj000e69p2o4sss3de', 'cmp2la1it000iqp96kg8wc3me'),
('cmp3c41or000g69p2p3s4129f', 128000.00, 19200.00, 108800.00, NULL, NULL, NULL, NULL, NULL, NULL, '2026-05-13 00:41:51.243', '2026-05-13 00:41:51.243', 'cmp3c41oj000e69p2o4sss3de', 'cmp2la1j3000oqp9608l63lol'),
('cmp41q73y000e13i8hunwp61y', 68000.00, 10200.00, 57800.00, 'RX-MM-99821', 'City Express', '/uploads/delivery/3006333a-8923-4e6e-a69a-6a32597319f3.jpg', 'USPS-Tracking-Number-on-Receipt.jpg', '2026-05-13 12:54:29.998', '2026-05-13 12:57:55.802', '2026-05-13 12:38:55.103', '2026-05-13 12:57:55.811', 'cmp41q73s000d13i8sjbhq3p9', 'cmp2la1ix000kqp96590c3zme');

-- --------------------------------------------------------

--
-- Table structure for table `payment`
--

CREATE TABLE `payment` (
  `id` varchar(191) NOT NULL,
  `screenshotUrl` varchar(1000) DEFAULT NULL,
  `screenshotName` varchar(255) DEFAULT NULL,
  `paymentMethod` varchar(100) DEFAULT NULL,
  `referenceNumber` varchar(255) DEFAULT NULL,
  `amountSent` decimal(10,2) DEFAULT NULL,
  `verifiedAmount` decimal(10,2) DEFAULT NULL,
  `status` enum('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `adminNote` text DEFAULT NULL,
  `reviewedAt` datetime(3) DEFAULT NULL,
  `reviewedBy` varchar(255) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `orderId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `payment`
--

INSERT INTO `payment` (`id`, `screenshotUrl`, `screenshotName`, `paymentMethod`, `referenceNumber`, `amountSent`, `verifiedAmount`, `status`, `adminNote`, `reviewedAt`, `reviewedBy`, `createdAt`, `updatedAt`, `orderId`) VALUES
('cmp41xc57000k13i8aljgt6i4', '/uploads/payment/cbfda0aa-271a-4f2a-aea3-63eae9af5511.jpg', 'rILDbWJV.jpg', 'KBZPay', '2026051299', 68000.00, 68000.00, 'APPROVED', '', '2026-05-13 12:48:42.053', 'Kreative Admin', '2026-05-13 12:44:28.219', '2026-05-13 12:48:42.063', 'cmp41q73s000d13i8sjbhq3p9');

-- --------------------------------------------------------

--
-- Table structure for table `report`
--

CREATE TABLE `report` (
  `id` varchar(191) NOT NULL,
  `type` enum('USER','ARTWORK') NOT NULL,
  `reason` enum('SCAM','FAKE_ARTWORK','INAPPROPRIATE_CONTENT','HARASSMENT','SPAM','COPYRIGHT_VIOLATION','COUNTERFEIT','OTHER') NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('PENDING','REVIEWED','RESOLVED','DISMISSED') NOT NULL DEFAULT 'PENDING',
  `adminNote` text DEFAULT NULL,
  `resolvedAt` datetime(3) DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `reportedById` varchar(191) NOT NULL,
  `reportedUserId` varchar(191) DEFAULT NULL,
  `reportedArtworkId` varchar(191) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `review`
--

CREATE TABLE `review` (
  `id` varchar(191) NOT NULL,
  `rating` int(11) NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `body` text DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `userId` varchar(191) NOT NULL,
  `artworkId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sitesettings`
--

CREATE TABLE `sitesettings` (
  `id` varchar(191) NOT NULL DEFAULT 'settings',
  `adminPaymentQr` varchar(1000) DEFAULT NULL,
  `adminPaymentMethod` varchar(100) DEFAULT NULL,
  `adminPaymentName` varchar(255) DEFAULT NULL,
  `adminPaymentNumber` varchar(100) DEFAULT NULL,
  `featurePricePaid` int(11) NOT NULL DEFAULT 5000,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sitesettings`
--

INSERT INTO `sitesettings` (`id`, `adminPaymentQr`, `adminPaymentMethod`, `adminPaymentName`, `adminPaymentNumber`, `featurePricePaid`, `createdAt`, `updatedAt`) VALUES
('settings', '/uploads/admin/8db8e6f4-977b-4f95-a3af-5c8f6f46d46d.jpg', 'KBZPay', 'Kreative Myanmar', '09 000 000 000', 5000, '2026-05-12 12:09:45.889', '2026-05-13 12:41:39.253');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id` varchar(191) NOT NULL,
  `name` varchar(255) DEFAULT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) DEFAULT NULL,
  `role` enum('COLLECTOR','ARTIST','ADMIN') NOT NULL DEFAULT 'COLLECTOR',
  `bio` text DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `postalCode` varchar(20) DEFAULT NULL,
  `addressLine1` varchar(255) DEFAULT NULL,
  `website` varchar(500) DEFAULT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `artStyle` varchar(255) DEFAULT NULL,
  `portfolioUrl` varchar(500) DEFAULT NULL,
  `avatarUrl` varchar(1000) DEFAULT NULL,
  `bannerUrl` varchar(1000) DEFAULT NULL,
  `idProofUrl` varchar(1000) DEFAULT NULL,
  `payoutQrCode` varchar(1000) DEFAULT NULL,
  `payoutMethod` varchar(100) DEFAULT NULL,
  `payoutDetails` text DEFAULT NULL,
  `isVerified` tinyint(1) NOT NULL DEFAULT 0,
  `isBlocked` tinyint(1) NOT NULL DEFAULT 0,
  `warningCount` int(11) NOT NULL DEFAULT 0,
  `freeFeatureUsed` tinyint(1) NOT NULL DEFAULT 0,
  `totalEarnings` decimal(10,2) NOT NULL DEFAULT 0.00,
  `pendingPayout` decimal(10,2) NOT NULL DEFAULT 0.00,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `updatedAt` datetime(3) NOT NULL,
  `featureCredits` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `name`, `email`, `password`, `role`, `bio`, `country`, `city`, `postalCode`, `addressLine1`, `website`, `phone`, `artStyle`, `portfolioUrl`, `avatarUrl`, `bannerUrl`, `idProofUrl`, `payoutQrCode`, `payoutMethod`, `payoutDetails`, `isVerified`, `isBlocked`, `warningCount`, `freeFeatureUsed`, `totalEarnings`, `pendingPayout`, `createdAt`, `updatedAt`, `featureCredits`) VALUES
('cmp2l8th20000w912799idm3m', 'Kreative Admin', 'admin@kreative.mm', '$2a$12$v/jfCT5GhwLYnCcQDBCj0OiDz.9hOiyt.7PNJzSY3ZBHhbBg6RRZS', 'ADMIN', NULL, 'Myanmar', 'Yangon', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 0, 0, 0.00, 0.00, '2026-05-12 12:09:44.244', '2026-05-12 12:09:44.244', 0),
('cmp2l8tsz0001w9123ushw2pv', 'Nilar Tun', 'nilar.tun@kreative.mm', '$2a$12$w7OGg4Laun1NUgXvsrxUNO9a2rrTxlp1ED68EnTGKkqdcOFXsq4ky', 'ARTIST', 'Yangon studio painter — oils and acrylics on linen and panel; evening cityscapes and botanical studies.', 'Myanmar', 'Yangon', NULL, NULL, NULL, NULL, 'Contemporary landscape', 'https://instagram.com', NULL, NULL, NULL, NULL, 'KBZPay', '09 700 111 222', 1, 0, 0, 0, 0.00, 0.00, '2026-05-12 12:09:44.675', '2026-05-12 12:10:40.134', 0),
('cmp2l8u4u0002w912ipdrfdxs', 'Pyae Sone Aung', 'pyae.sone@kreative.mm', '$2a$12$wB.Z0YkwltT6XX1kSker4O8g5858wZF.IB/czTnLczq6o7D1q1W32', 'ARTIST', 'Mandalay-based colorist — plein-air oils, soft pastel figures, and ink studies from life.', 'Myanmar', 'Mandalay', NULL, NULL, NULL, NULL, 'Color & movement', NULL, NULL, NULL, NULL, '/uploads/qr/5b747057-3808-4d89-9294-d9c3e3bfa4fa.jpg', 'AYA Bank', 'Pyae Sone Aung — 2030405060', 1, 0, 0, 0, 57800.00, 0.00, '2026-05-12 12:09:45.103', '2026-05-13 12:57:55.686', 0),
('cmp2l8ued0003w9125qfdpcqv', 'Khin Sandar Win', 'khin.sandar@kreative.mm', '$2a$12$DyK4cJ4rMnP7z3TnyPlkYOkaZN4BW5elY9CMoB2PU5RQu1D1MQt4S', 'ARTIST', 'Taunggyi painter — mineral pigments, gold leaf accents, and mixed media on cotton and panel.', 'Myanmar', 'Taunggyi', NULL, NULL, NULL, NULL, 'Traditional & mixed media', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 0.00, 0.00, '2026-05-12 12:09:45.446', '2026-05-12 12:10:40.896', 0),
('cmp2l8uo70004w912qvmxei57', 'Hnin Wai Cho', 'collector@kreative.mm', '$2a$12$wQ6J3RH1TL7ctNgHiTjqdOU9vjvtDSvqFLyOTNJ3ArcEuKzgICfTq', 'COLLECTOR', NULL, 'Myanmar', 'Yangon', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 0.00, 0.00, '2026-05-12 12:09:45.796', '2026-05-12 12:10:41.244', 0),
('cmp40x1la000013i83wloryq3', 'Ko Oo', 'ko.oo@gmail.com', '$2a$12$aoCWoevKDpljaE5mWe3spe1r5WoHqCIEID4iIC4TPwvAoZKRRahKa', 'COLLECTOR', NULL, 'Myanmar', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 0.00, 0.00, '2026-05-13 12:16:14.926', '2026-05-13 12:16:14.926', 0);

-- --------------------------------------------------------

--
-- Table structure for table `wishlistitem`
--

CREATE TABLE `wishlistitem` (
  `id` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `userId` varchar(191) NOT NULL,
  `artworkId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wishlistitem`
--

INSERT INTO `wishlistitem` (`id`, `createdAt`, `userId`, `artworkId`) VALUES
('cmp3ewrs70001m09196n4ixo1', '2026-05-13 02:00:10.656', 'cmp2l8tsz0001w9123ushw2pv', 'cmp2la1im000eqp96vmri52m4');

-- --------------------------------------------------------

--
-- Table structure for table `_prisma_migrations`
--

CREATE TABLE `_prisma_migrations` (
  `id` varchar(36) NOT NULL,
  `checksum` varchar(64) NOT NULL,
  `finished_at` datetime(3) DEFAULT NULL,
  `migration_name` varchar(255) NOT NULL,
  `logs` text DEFAULT NULL,
  `rolled_back_at` datetime(3) DEFAULT NULL,
  `started_at` datetime(3) NOT NULL DEFAULT current_timestamp(3),
  `applied_steps_count` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `_prisma_migrations`
--

INSERT INTO `_prisma_migrations` (`id`, `checksum`, `finished_at`, `migration_name`, `logs`, `rolled_back_at`, `started_at`, `applied_steps_count`) VALUES
('07d6f8b7-2736-4750-a0a5-1643d90d9dfe', '0f5c1de0f16050279e340d3849a28f5c119eaae78f256d9865bb5c6eb3f16308', '2026-05-12 12:09:42.609', '20260512120942_artwork_shop_index', NULL, NULL, '2026-05-12 12:09:42.508', 1),
('38ca6bef-e16d-462a-94aa-a5cd9d8b2c03', '817f1bc1fba1ebdc98076900b4fe3c0c92afe9d1ef1182bc68d9f9317d778e3f', '2026-05-12 12:09:38.710', '20260510011518_wishlist_site_settings_delivery', NULL, NULL, '2026-05-12 12:09:37.137', 1),
('943a0563-adeb-4ed6-b134-b7a19edadcb1', '69e19886163cd69f072996dfe8368e3481dc37f280efd5fa649cea4fcd674330', '2026-05-12 12:09:38.784', '20260510023000_painting_only_categories', NULL, NULL, '2026-05-12 12:09:38.724', 1),
('e79b478d-2be4-4625-b15b-87a287cb3327', '57a5bd3e34e3342e0ed4f97eeee9f8bb08b8212a2f3af274b66d7c1e72811b2f', '2026-05-12 12:09:38.723', '20260510014548_artist_delivery_proof', NULL, NULL, '2026-05-12 12:09:38.713', 1);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `artistplanorder`
--
ALTER TABLE `artistplanorder`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `ArtistPlanOrder_orderNumber_key` (`orderNumber`),
  ADD KEY `ArtistPlanOrder_userId_idx` (`userId`),
  ADD KEY `ArtistPlanOrder_status_idx` (`status`);

--
-- Indexes for table `artwork`
--
ALTER TABLE `artwork`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Artwork_artistId_idx` (`artistId`),
  ADD KEY `Artwork_status_idx` (`status`),
  ADD KEY `Artwork_category_idx` (`category`),
  ADD KEY `Artwork_featured_idx` (`featured`),
  ADD KEY `Artwork_featureRequested_idx` (`featureRequested`),
  ADD KEY `Artwork_status_category_createdAt_idx` (`status`,`category`,`createdAt`);

--
-- Indexes for table `auditlog`
--
ALTER TABLE `auditlog`
  ADD PRIMARY KEY (`id`),
  ADD KEY `AuditLog_orderId_idx` (`orderId`);

--
-- Indexes for table `block`
--
ALTER TABLE `block`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Block_blockedById_blockedUserId_key` (`blockedById`,`blockedUserId`),
  ADD KEY `Block_blockedUserId_idx` (`blockedUserId`);

--
-- Indexes for table `cart`
--
ALTER TABLE `cart`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Cart_userId_key` (`userId`);

--
-- Indexes for table `cartitem`
--
ALTER TABLE `cartitem`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `CartItem_cartId_artworkId_key` (`cartId`,`artworkId`),
  ADD KEY `CartItem_artworkId_idx` (`artworkId`);

--
-- Indexes for table `comment`
--
ALTER TABLE `comment`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Comment_artworkId_idx` (`artworkId`),
  ADD KEY `Comment_userId_fkey` (`userId`);

--
-- Indexes for table `favorite`
--
ALTER TABLE `favorite`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Favorite_userId_artworkId_key` (`userId`,`artworkId`),
  ADD KEY `Favorite_artworkId_idx` (`artworkId`);

--
-- Indexes for table `like`
--
ALTER TABLE `like`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Like_userId_artworkId_key` (`userId`,`artworkId`),
  ADD KEY `Like_artworkId_idx` (`artworkId`);

--
-- Indexes for table `message`
--
ALTER TABLE `message`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Message_senderId_idx` (`senderId`),
  ADD KEY `Message_receiverId_idx` (`receiverId`),
  ADD KEY `Message_artworkId_fkey` (`artworkId`);

--
-- Indexes for table `notification`
--
ALTER TABLE `notification`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Notification_userId_idx` (`userId`),
  ADD KEY `Notification_read_idx` (`read`);

--
-- Indexes for table `order`
--
ALTER TABLE `order`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Order_orderNumber_key` (`orderNumber`),
  ADD KEY `Order_collectorId_idx` (`collectorId`),
  ADD KEY `Order_artworkId_idx` (`artworkId`),
  ADD KEY `Order_status_idx` (`status`);

--
-- Indexes for table `orderitem`
--
ALTER TABLE `orderitem`
  ADD PRIMARY KEY (`id`),
  ADD KEY `OrderItem_orderId_idx` (`orderId`),
  ADD KEY `OrderItem_artworkId_idx` (`artworkId`);

--
-- Indexes for table `payment`
--
ALTER TABLE `payment`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Payment_orderId_key` (`orderId`),
  ADD UNIQUE KEY `Payment_referenceNumber_key` (`referenceNumber`),
  ADD KEY `Payment_status_idx` (`status`),
  ADD KEY `Payment_referenceNumber_idx` (`referenceNumber`);

--
-- Indexes for table `report`
--
ALTER TABLE `report`
  ADD PRIMARY KEY (`id`),
  ADD KEY `Report_status_idx` (`status`),
  ADD KEY `Report_type_idx` (`type`),
  ADD KEY `Report_reportedById_fkey` (`reportedById`),
  ADD KEY `Report_reportedUserId_fkey` (`reportedUserId`),
  ADD KEY `Report_reportedArtworkId_fkey` (`reportedArtworkId`);

--
-- Indexes for table `review`
--
ALTER TABLE `review`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `Review_userId_artworkId_key` (`userId`,`artworkId`),
  ADD KEY `Review_artworkId_idx` (`artworkId`);

--
-- Indexes for table `sitesettings`
--
ALTER TABLE `sitesettings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `User_email_key` (`email`),
  ADD KEY `User_role_idx` (`role`),
  ADD KEY `User_isVerified_idx` (`isVerified`),
  ADD KEY `User_isBlocked_idx` (`isBlocked`);

--
-- Indexes for table `wishlistitem`
--
ALTER TABLE `wishlistitem`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `WishlistItem_userId_artworkId_key` (`userId`,`artworkId`),
  ADD KEY `WishlistItem_artworkId_idx` (`artworkId`);

--
-- Indexes for table `_prisma_migrations`
--
ALTER TABLE `_prisma_migrations`
  ADD PRIMARY KEY (`id`);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `artistplanorder`
--
ALTER TABLE `artistplanorder`
  ADD CONSTRAINT `ArtistPlanOrder_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `artwork`
--
ALTER TABLE `artwork`
  ADD CONSTRAINT `Artwork_artistId_fkey` FOREIGN KEY (`artistId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `auditlog`
--
ALTER TABLE `auditlog`
  ADD CONSTRAINT `AuditLog_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `order` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `block`
--
ALTER TABLE `block`
  ADD CONSTRAINT `Block_blockedById_fkey` FOREIGN KEY (`blockedById`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Block_blockedUserId_fkey` FOREIGN KEY (`blockedUserId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `cart`
--
ALTER TABLE `cart`
  ADD CONSTRAINT `Cart_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `cartitem`
--
ALTER TABLE `cartitem`
  ADD CONSTRAINT `CartItem_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `CartItem_cartId_fkey` FOREIGN KEY (`cartId`) REFERENCES `cart` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `comment`
--
ALTER TABLE `comment`
  ADD CONSTRAINT `Comment_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Comment_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `favorite`
--
ALTER TABLE `favorite`
  ADD CONSTRAINT `Favorite_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Favorite_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `like`
--
ALTER TABLE `like`
  ADD CONSTRAINT `Like_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Like_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `message`
--
ALTER TABLE `message`
  ADD CONSTRAINT `Message_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Message_receiverId_fkey` FOREIGN KEY (`receiverId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Message_senderId_fkey` FOREIGN KEY (`senderId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `notification`
--
ALTER TABLE `notification`
  ADD CONSTRAINT `Notification_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `order`
--
ALTER TABLE `order`
  ADD CONSTRAINT `Order_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Order_collectorId_fkey` FOREIGN KEY (`collectorId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `orderitem`
--
ALTER TABLE `orderitem`
  ADD CONSTRAINT `OrderItem_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `OrderItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `order` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `payment`
--
ALTER TABLE `payment`
  ADD CONSTRAINT `Payment_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `order` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `report`
--
ALTER TABLE `report`
  ADD CONSTRAINT `Report_reportedArtworkId_fkey` FOREIGN KEY (`reportedArtworkId`) REFERENCES `artwork` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `Report_reportedById_fkey` FOREIGN KEY (`reportedById`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Report_reportedUserId_fkey` FOREIGN KEY (`reportedUserId`) REFERENCES `user` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Constraints for table `review`
--
ALTER TABLE `review`
  ADD CONSTRAINT `Review_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `Review_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `wishlistitem`
--
ALTER TABLE `wishlistitem`
  ADD CONSTRAINT `WishlistItem_artworkId_fkey` FOREIGN KEY (`artworkId`) REFERENCES `artwork` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `WishlistItem_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
