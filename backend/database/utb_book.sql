-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: utb_book
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `book_copies`
--

DROP TABLE IF EXISTS `book_copies`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_copies` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `book_id` bigint unsigned NOT NULL,
  `kode_eksemplar` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `qr_code_hash` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('tersedia','dibooking','dipinjam','rusak_berat','hilang') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'tersedia',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `book_copies_kode_eksemplar_unique` (`kode_eksemplar`),
  UNIQUE KEY `book_copies_qr_code_hash_unique` (`qr_code_hash`),
  KEY `book_copies_book_id_foreign` (`book_id`),
  CONSTRAINT `book_copies_book_id_foreign` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_copies`
--

LOCK TABLES `book_copies` WRITE;
/*!40000 ALTER TABLE `book_copies` DISABLE KEYS */;
INSERT INTO `book_copies` VALUES (1,1,'UTB-BK001-C1','f86c1c678e911395d510195581f0f31abb86e1298f9f1339082420e355afb74d','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(2,1,'UTB-BK001-C2','4b1a60096cb2544ed428036eb5d4d167f0b1a8b8b4cd08b55f003307891a9e06','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(3,2,'UTB-BK002-C1','41300452251a7ab24e25e3fd3ef5bd48b5e5d54d6295a421bd5c83598be4a353','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(4,2,'UTB-BK002-C2','f745efa8e4e85a43f94f50423a7fdce855b6f9db19ece340a30241c53a77d611','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(5,3,'UTB-BK003-C1','c4322bd4d36a7c546fb367006cfdab2aecdf081aabf6b9291537e1ad2d601397','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(6,3,'UTB-BK003-C2','59a89abd34ab79be0cc6a5ae1e701803a4bb9fbe4cdc6d7716c6859409c6c8c0','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(7,4,'UTB-BK004-C1','125d5478aa945da48a2625c89be70bf5912bc4c3a8f0b86dde33b0ab43257c2c','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(8,4,'UTB-BK004-C2','ce36a95891a86022937f93b7808e3135854f291571a54f4aabdab6bd812db940','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(9,5,'UTB-BK005-C1','d1e19bb8724d93fd360aa8f8cb431f121e6ffcdd5f2e4dcd749ad2c6b6ba036e','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(10,5,'UTB-BK005-C2','45f3e37288f83b90527c6bcad9735ff2d181211016a675558d7ea96a9d676538','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(11,6,'UTB-BK006-C1','000e201f2ea78a38a26c7ab0967924acc921adb25dc56f5b95b3a086ced5bb64','tersedia','2026-12-09 10:05:42','2026-12-11 16:00:05'),(12,6,'UTB-BK006-C2','873c2d1b65960271506a9813edbd54b82b3141fffb88ff395994058001632905','tersedia','2026-12-09 10:05:42','2026-12-09 23:17:09'),(13,7,'UTB-BK007-C1','efbe7e58fdfed7293ab99eb14c4034bc03017d6506a3660829d6a055d974c8a8','tersedia','2026-12-09 10:05:42','2026-12-11 18:17:01'),(14,7,'UTB-BK007-C2','6706ebe079029a8c49954a1f8d53d87f6ae1b650ea31ec857d2698f03b9c5029','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(15,8,'UTB-BK008-C1','2ddc258a7e4353cd7755d986615fcacecf1cef98d6de74d8fcaf976ee15666b4','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(16,8,'UTB-BK008-C2','6379e0a2df040f8a13cb4e6828a0884f79a1e7c33ca6b872ff4d6f3bd08ab9f8','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(17,9,'UTB-BK009-C1','161496c0b6d9be8cb6333063e6f08a8fb1351a049e6885a15a8a5f7bf06d442b','rusak_berat','2026-12-09 10:05:42','2026-12-11 17:38:23'),(18,9,'UTB-BK009-C2','6adc7513ebd34d336c5cc587ea802ccfb2c7b3d8d0c774190a45fa9b74b43ef8','tersedia','2026-12-09 10:05:42','2026-12-11 18:17:18'),(19,10,'UTB-BK010-C1','27538ad832a4f8c1bb5c8e7f74e325599ea57faa782a2bf4c73effa6f4c3aeba','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(20,10,'UTB-BK010-C2','f86fb494e6a710b3df4deb94328a6ec0895b0882dc8008bf18c8e210a3012494','tersedia','2026-12-09 10:05:42','2026-12-09 10:20:54'),(21,6,'UTB-BK006-C3','2005a048413f16a9df5107fdbcbee2500d1d0972456e0d27e95a58ec323d0d9b','tersedia','2026-12-09 10:53:41','2026-12-09 10:53:41'),(22,11,'UTB-BK011-C1','f545bc7fb6d27c4f6a5d6e35dc810908da79fcd09c13dd4756217e58fe748401','tersedia','2026-12-09 22:43:41','2026-12-11 17:36:56'),(23,11,'UTB-BK011-C2','8cf7a1505317f57536e6c931415ab8d53bbe1f628380b9e1d42d365c7c646e06','tersedia','2026-12-09 22:43:41','2026-12-09 22:43:41'),(24,11,'UTB-BK011-C3','39983271d2510299b6f066265d89a604240971b863a535572751ef6ff6824cc9','tersedia','2026-12-09 22:44:00','2026-12-09 22:44:00'),(25,11,'UTB-BK011-C4','0a793681d2a3b876422c9e9f8c0392fb74ee7e348f04343720af1c0f3901861d','tersedia','2026-12-09 22:44:00','2026-12-09 22:44:00'),(26,11,'UTB-BK011-C5','54a28d6edceef3b661db0f692ef8f517c55c21e533ed9168bf2da09e9ab5255f','tersedia','2026-12-09 22:44:00','2026-12-09 22:44:00'),(27,11,'UTB-BK011-C6','e36f8fdc66a48596d5f02525242518ef42fcbad8b511bda6e3e2b838487aba38','tersedia','2026-12-09 22:44:00','2026-12-09 22:44:00');
/*!40000 ALTER TABLE `book_copies` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_requests`
--

DROP TABLE IF EXISTS `book_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_requests` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `judul_buku` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `penulis` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('menunggu','disetujui','ditolak') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `book_requests_user_id_foreign` (`user_id`),
  CONSTRAINT `book_requests_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_requests`
--

LOCK TABLES `book_requests` WRITE;
/*!40000 ALTER TABLE `book_requests` DISABLE KEYS */;
INSERT INTO `book_requests` VALUES (2,6,'laut bercerita',NULL,'disetujui','2026-12-11 17:45:30','2026-12-11 17:46:06');
/*!40000 ALTER TABLE `book_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_copy_id` bigint unsigned NOT NULL,
  `waktu_booking` datetime NOT NULL,
  `batas_ambil` datetime NOT NULL,
  `status` enum('aktif','selesai','batal','hangus') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `bookings_user_id_foreign` (`user_id`),
  KEY `bookings_book_copy_id_foreign` (`book_copy_id`),
  CONSTRAINT `bookings_book_copy_id_foreign` FOREIGN KEY (`book_copy_id`) REFERENCES `book_copies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (5,6,11,'2026-12-09 17:47:19','2026-12-10 17:47:19','hangus','2026-12-09 10:47:19','2026-12-11 16:00:05'),(6,6,22,'2026-12-12 00:06:49','2026-12-13 00:06:49','selesai','2026-12-11 17:06:49','2026-12-11 17:31:06'),(7,6,17,'2026-12-12 00:07:16','2026-12-13 00:07:16','selesai','2026-12-11 17:07:16','2026-12-11 17:30:43'),(8,6,18,'2026-12-12 00:51:24','2026-12-13 00:51:24','selesai','2026-12-11 17:51:24','2026-12-11 18:01:47'),(9,6,13,'2026-12-12 00:51:42','2026-12-13 00:51:42','selesai','2026-12-11 17:51:42','2026-12-11 18:02:00');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `books`
--

DROP TABLE IF EXISTS `books`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `books` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint unsigned NOT NULL,
  `isbn` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL,
  `judul` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `penulis` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `penerbit` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tahun_terbit` year NOT NULL,
  `kode_rak` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `hashtags` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sinopsis` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `cover_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `warna_punggung` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#14534B',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `books_isbn_unique` (`isbn`),
  KEY `books_category_id_foreign` (`category_id`),
  CONSTRAINT `books_category_id_foreign` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `books`
--

LOCK TABLES `books` WRITE;
/*!40000 ALTER TABLE `books` DISABLE KEYS */;
INSERT INTO `books` VALUES (1,1,'9780132350884','Clean Code: A Handbook of Agile Software Craftsmanship','Robert C. Martin','Prentice Hall',2008,'RAK-RPL-01','#CleanCode #RPL #BestPractice','Panduan menulis kode yang bersih, mudah dibaca, dan mudah dirawat melalui prinsip, pola, dan studi kasus refactoring nyata.',NULL,'#14534B','2026-10-25 10:15:36','2026-12-09 10:15:36'),(2,1,'9781259872976','Software Engineering: A Practitioner\'s Approach','Roger S. Pressman','McGraw-Hill',2019,'RAK-RPL-02','#SoftwareEngineering #SDLC #RPL','Referensi komprehensif rekayasa perangkat lunak: proses, pemodelan, manajemen proyek, dan jaminan kualitas.',NULL,'#1E6B61','2026-10-22 10:15:36','2026-12-09 10:15:36'),(3,2,'9780078022159','Database System Concepts','Abraham Silberschatz','McGraw-Hill',2020,'RAK-DB-01','#Database #SQL #BasisData','Konsep inti sistem basis data: model relasional, SQL, desain database, transaksi, dan pemrosesan kueri.',NULL,'#1D4ED8','2026-10-19 10:15:36','2026-12-09 10:15:36'),(4,2,'9781449373320','Designing Data-Intensive Applications','Martin Kleppmann','O\'Reilly Media',2017,'RAK-DB-02','#BigData #ArsitekturData #Backend','Prinsip di balik sistem data modern: replikasi, partisi, konsistensi, dan pemrosesan batch maupun stream.',NULL,'#2563EB','2026-10-16 10:15:36','2026-12-09 10:15:36'),(5,3,'9780134610993','Artificial Intelligence: A Modern Approach','Stuart Russell & Peter Norvig','Pearson',2021,'RAK-AI-01','#AI #KecerdasanBuatan #Algoritma','Buku teks kecerdasan buatan: pencarian, logika, pembelajaran mesin, dan agen cerdas.',NULL,'#9D4EDD','2026-10-13 10:15:36','2026-12-09 10:15:36'),(6,3,'9781098125974','Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow','Aurélien Géron','O\'Reilly Media',2022,'RAK-AI-02','#MachineLearning #Python #DeepLearning','Pengantar praktis machine learning dan deep learning dengan Python beserta contoh proyek end-to-end.',NULL,'#7B2CBF','2026-12-08 10:15:36','2026-12-09 10:15:36'),(7,4,'9780307887894','The Lean Startup','Eric Ries','Crown Business',2011,'RAK-BIS-01','#Startup #BisnisDigital #Inovasi','Metode membangun startup melalui eksperimen cepat, validated learning, dan siklus build-measure-learn.',NULL,'#D94E28','2026-12-07 10:15:36','2026-12-09 10:15:36'),(8,4,'9789792912340','Manajemen Proyek Sistem Informasi','Budi Sutedjo Dharma Oetomo','Andi Offset',2020,'RAK-BIS-02','#ManajemenProyek #SistemInformasi #IT','Pembahasan perencanaan, pelaksanaan, dan pengendalian proyek sistem informasi dalam organisasi.',NULL,'#E06D4B','2026-12-06 10:15:36','2026-12-09 10:15:36'),(9,5,'9780321965516','Don\'t Make Me Think, Revisited','Steve Krug','New Riders',2014,'RAK-UI-01','#UIUX #Usability #WebDesign','Prinsip usability web yang ringkas: antarmuka yang jelas dan intuitif tanpa membuat pengguna berpikir keras.',NULL,'#F59E0B','2026-12-05 10:15:36','2026-12-09 10:15:36'),(10,5,'9781098153267','Laravel: Up & Running','Matt Stauffer','O\'Reilly Media',2023,'RAK-UI-02','#Laravel #PHP #WebDevelopment','Panduan pengembangan aplikasi web dengan framework Laravel, dari routing hingga arsitektur aplikasi.',NULL,'#D97706','2026-12-04 10:15:36','2026-12-09 10:15:36'),(11,5,'9786021514528','Artificial Intelligence: A Modern Approach (Edisi ke-4)','Stuart Russell, Peter Norvig','Pearson',2026,'RAK-AI-01','#KecerdasanBuatan #AI #Informatika #BelajarAI','Buku referensi utama yang membahas teori dan praktik kecerdasan buatan secara menyeluruh. Di dalamnya dijelaskan konsep agen cerdas, algoritma pencarian, representasi pengetahuan, pembelajaran mesin (machine learning), pemrosesan bahasa alami (NLP), hingga robotika dan etika AI modern.','/storage/covers/7WxY8sDd3JVpKsA4efqJHX4FD1aaFbRc0eRMIrvT.jpg','#5d4c1d','2026-12-09 22:43:41','2026-12-11 16:59:32');
/*!40000 ALTER TABLE `books` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nama_kategori` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `warna_badge` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '#14534B',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `categories_nama_kategori_unique` (`nama_kategori`),
  UNIQUE KEY `categories_slug_unique` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Rekayasa Perangkat Lunak','rekayasa-perangkat-lunak','#14534B','2026-12-09 10:05:42','2026-12-09 10:05:42'),(2,'Sistem Informasi & Basis Data','sistem-informasi-basis-data','#1D4ED8','2026-12-09 10:05:42','2026-12-09 10:05:42'),(3,'Kecerdasan Buatan & Data','kecerdasan-buatan-data','#9D4EDD','2026-12-09 10:05:42','2026-12-09 10:05:42'),(4,'Manajemen & Bisnis Digital','manajemen-bisnis-digital','#D94E28','2026-12-09 10:05:42','2026-12-09 10:05:42'),(5,'Desain UI/UX & Pengembangan Web','desain-uiux-pengembangan-web','#F59E0B','2026-12-09 10:05:42','2026-12-09 10:05:42');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `fines`
--

DROP TABLE IF EXISTS `fines`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fines` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `loan_id` bigint unsigned NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `jenis_denda` enum('keterlambatan','rusak_berat','hilang') COLLATE utf8mb4_unicode_ci NOT NULL,
  `jumlah_hari_telat` int NOT NULL DEFAULT '0',
  `nominal` decimal(10,2) NOT NULL,
  `status_bayar` enum('belum_lunas','lunas') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'belum_lunas',
  `tanggal_lunas` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fines_loan_id_foreign` (`loan_id`),
  KEY `fines_user_id_foreign` (`user_id`),
  CONSTRAINT `fines_loan_id_foreign` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fines_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `fines`
--

LOCK TABLES `fines` WRITE;
/*!40000 ALTER TABLE `fines` DISABLE KEYS */;
INSERT INTO `fines` VALUES (1,1,4,'keterlambatan',5,5000.00,'lunas','2026-12-10 07:50:20','2026-12-09 10:15:36','2026-12-10 00:50:20'),(4,5,6,'rusak_berat',0,0.00,'lunas','2026-12-12 00:42:25','2026-12-11 17:38:23','2026-12-11 17:42:25'),(5,8,6,'keterlambatan',5,5000.00,'lunas','2026-12-12 01:16:01','2026-12-11 18:12:35','2026-12-11 18:16:01');
/*!40000 ALTER TABLE `fines` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `loans`
--

DROP TABLE IF EXISTS `loans`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `loans` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_copy_id` bigint unsigned NOT NULL,
  `booking_id` bigint unsigned DEFAULT NULL,
  `petugas_pinjam_id` bigint unsigned NOT NULL,
  `petugas_kembali_id` bigint unsigned DEFAULT NULL,
  `tanggal_pinjam` datetime NOT NULL,
  `tanggal_jatuh_tempo` datetime NOT NULL,
  `tanggal_kembali` datetime DEFAULT NULL,
  `sudah_diperpanjang` tinyint(1) NOT NULL DEFAULT '0',
  `status` enum('dipinjam','kembali','terlambat','bermasalah') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'dipinjam',
  `kondisi_kembali` enum('bagus','rusak_ringan','rusak_berat','hilang') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `loans_user_id_foreign` (`user_id`),
  KEY `loans_book_copy_id_foreign` (`book_copy_id`),
  KEY `loans_booking_id_foreign` (`booking_id`),
  KEY `loans_petugas_pinjam_id_foreign` (`petugas_pinjam_id`),
  KEY `loans_petugas_kembali_id_foreign` (`petugas_kembali_id`),
  CONSTRAINT `loans_book_copy_id_foreign` FOREIGN KEY (`book_copy_id`) REFERENCES `book_copies` (`id`) ON DELETE CASCADE,
  CONSTRAINT `loans_booking_id_foreign` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `loans_petugas_kembali_id_foreign` FOREIGN KEY (`petugas_kembali_id`) REFERENCES `users` (`id`),
  CONSTRAINT `loans_petugas_pinjam_id_foreign` FOREIGN KEY (`petugas_pinjam_id`) REFERENCES `users` (`id`),
  CONSTRAINT `loans_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `loans`
--

LOCK TABLES `loans` WRITE;
/*!40000 ALTER TABLE `loans` DISABLE KEYS */;
INSERT INTO `loans` VALUES (1,4,2,NULL,1,1,'2026-11-27 17:15:36','2026-12-07 13:00:00','2026-12-08 17:15:36',0,'kembali','bagus','2026-12-09 10:15:36','2026-12-09 10:15:36'),(4,6,12,NULL,1,1,'2026-12-10 16:15:02','2026-12-07 13:00:00','2026-12-10 06:17:09',0,'kembali','bagus','2026-12-09 23:15:02','2026-12-09 23:17:09'),(5,6,17,7,1,1,'2026-12-12 00:30:43','2026-12-26 00:30:43','2026-12-12 00:38:23',1,'bermasalah','rusak_berat','2026-12-11 17:30:43','2026-12-11 17:38:23'),(6,6,22,6,1,1,'2026-12-12 00:31:06','2026-12-19 00:31:06','2026-12-12 00:36:56',0,'kembali','bagus','2026-12-11 17:31:06','2026-12-11 17:36:56'),(7,6,18,8,1,1,'2026-12-12 01:01:47','2026-12-13 01:01:47','2026-12-12 01:17:18',0,'kembali','bagus','2026-12-11 18:01:47','2026-12-11 18:17:18'),(8,6,13,9,1,1,'2026-12-12 01:02:00','2026-12-07 01:02:00','2026-12-12 01:17:01',0,'kembali','bagus','2026-12-11 18:02:00','2026-12-11 18:17:01');
/*!40000 ALTER TABLE `loans` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `migrations`
--

DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `migrations`
--

LOCK TABLES `migrations` WRITE;
/*!40000 ALTER TABLE `migrations` DISABLE KEYS */;
INSERT INTO `migrations` VALUES (1,'2025_01_01_000001_create_users_table',1),(2,'2025_01_01_000002_create_categories_table',1),(3,'2025_01_01_000003_create_books_table',1),(4,'2025_01_01_000004_create_book_copies_table',1),(5,'2025_01_01_000005_create_bookings_table',1),(6,'2025_01_01_000006_create_loans_table',1),(7,'2025_01_01_000007_create_fines_table',1),(8,'2025_01_01_000008_create_waitlists_table',1),(9,'2025_01_01_000009_create_reviews_table',1),(10,'2026_12_09_171244_create_personal_access_tokens_table',2),(11,'2026_12_12_000001_create_book_requests_table',3);
/*!40000 ALTER TABLE `migrations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `personal_access_tokens`
--

DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `personal_access_tokens`
--

LOCK TABLES `personal_access_tokens` WRITE;
/*!40000 ALTER TABLE `personal_access_tokens` DISABLE KEYS */;
INSERT INTO `personal_access_tokens` VALUES (52,'App\\Models\\User',6,'utb-book','3e1d7b5f128442f1ec37f9506c0687359c023e47f894c9ef07a34dde176dade9','[\"*\"]','2026-12-11 19:05:14',NULL,'2026-12-11 19:04:32','2026-12-11 19:05:14');
/*!40000 ALTER TABLE `personal_access_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `loan_id` bigint unsigned NOT NULL,
  `rating` tinyint unsigned NOT NULL,
  `komentar` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `reviews_user_id_book_id_unique` (`user_id`,`book_id`),
  KEY `reviews_book_id_foreign` (`book_id`),
  KEY `reviews_loan_id_foreign` (`loan_id`),
  CONSTRAINT `reviews_book_id_foreign` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_loan_id_foreign` FOREIGN KEY (`loan_id`) REFERENCES `loans` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reviews_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (2,6,11,6,5,'bukunya baguss bangettt','2026-12-11 17:40:30','2026-12-11 17:40:30'),(3,6,7,8,5,'bukunya bagus','2026-12-11 19:05:12','2026-12-11 19:05:12');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `nim` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `nama` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `no_wa` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('mahasiswa','petugas') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'mahasiswa',
  `qr_member_code` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_blocked` tinyint(1) NOT NULL DEFAULT '0',
  `blocked_reason` text COLLATE utf8mb4_unicode_ci,
  `daily_cancel_count` int unsigned NOT NULL DEFAULT '0',
  `last_cancel_date` date DEFAULT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_email_unique` (`email`),
  UNIQUE KEY `users_nim_unique` (`nim`),
  UNIQUE KEY `users_qr_member_code_unique` (`qr_member_code`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,NULL,'Admin Perpustakaan UTB','petugas@utb.ac.id','081234567890','$2y$12$tukjGMAG2wyHzKS4hSo4hu4pLUPwObzOVvxyKJuhHtIYH/FnHD/uW','petugas',NULL,0,NULL,0,NULL,NULL,'2026-12-09 10:05:42','2026-12-09 10:15:36'),(2,'25552011153','Wiwi Widiastuti','25552011153@utb.ac.id','081222333444','$2y$12$hCw3YHJ2DAAZOs20ubcugu3wchO04CtyO5pSXYOgzatAehLG7gfWq','mahasiswa','UTB-MHS-25552011153',0,NULL,0,NULL,NULL,'2026-12-09 10:05:42','2026-12-09 10:20:54'),(3,'25552011154','Rizky Pratama','25552011154@utb.ac.id','081298765432','$2y$12$nY5Lhv.e5EMCtKEOBlO/eeKb4.Moh0bUn3k4cB6FRXhGZuBc1UZ9a','mahasiswa','UTB-MHS-25552011154',0,NULL,0,NULL,NULL,'2026-12-09 10:05:42','2026-12-09 10:20:54'),(4,'25552011155','Dimas Saputra','25552011155@utb.ac.id','081355566677','$2y$12$Ho1ZXWsJZFW.enPV.egL1.iuvTPBZpEi1blyeBVKZm1GiwTXfwE8O','mahasiswa','UTB-MHS-25552011155',0,NULL,0,NULL,NULL,'2026-12-09 10:05:42','2026-12-10 00:50:20'),(6,'2555201095','widia','25552011095@utb.ac.id','085723530929','$2y$12$miWIPcJR.HjiZXl7fuldNO1LdnRcKYzlU6sFlD4VGFGVHYjSvTz8i','mahasiswa','UTB-MHS-2555201095',0,NULL,1,'2026-12-11',NULL,'2026-12-09 10:45:51','2026-12-11 18:17:01');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `waitlists`
--

DROP TABLE IF EXISTS `waitlists`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `waitlists` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `book_id` bigint unsigned NOT NULL,
  `status` enum('menunggu','dinotifikasi','selesai','batal') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'menunggu',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `waitlists_user_id_foreign` (`user_id`),
  KEY `waitlists_book_id_foreign` (`book_id`),
  CONSTRAINT `waitlists_book_id_foreign` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `waitlists_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `waitlists`
--

LOCK TABLES `waitlists` WRITE;
/*!40000 ALTER TABLE `waitlists` DISABLE KEYS */;
/*!40000 ALTER TABLE `waitlists` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'utb_book'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-12 10:21:34
