mysqldump: [Warning] Using a password on the command line interface can be insecure.
-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: pharmacy_db
-- ------------------------------------------------------
-- Server version	8.0.46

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
mysqldump: Error: 'Access denied; you need (at least one of) the PROCESS privilege(s) for this operation' when trying to dump tablespaces

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKt8o6pivur7nn124jehx7cygw5` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Médicaments contre les infections bactériennes','Antibiotiques'),(3,'Médicaments destinés à réduire la douleur et la fièvre.','Analgésiques & Antipyrétiques'),(4,'Apports nutritionnels pour pallier les carences et renforcer le système immunitaire.','Vitamines & Compléments'),(5,'Traitements contre les réactions allergiques (rhume des foins, urticaire).','Antihistaminiques');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `barcode` varchar(255) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `expiry_date` date NOT NULL,
  `min_stock_alert` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `price` decimal(38,2) NOT NULL,
  `stock_quantity` int NOT NULL,
  `category_id` bigint NOT NULL,
  `image_url` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKgx7u8dh7jchokwfj25l57h7vj` (`barcode`,`expiry_date`),
  KEY `FKog2rp4qthbtt2lfyhfo32lsw9` (`category_id`),
  CONSTRAINT `FKog2rp4qthbtt2lfyhfo32lsw9` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,'3400930164471','Antibiotique à large spectre','2026-08-31',5,'Amoxicilline 1000mg',45.60,7,1,'/images/83f4e863-9f0a-4834-b826-e88504ea822c_Amoxicilline.jpeg'),(3,'3400930164478','Antibiotique à large spectre','2026-12-31',5,'Amoxicilline 500mg',45.50,2,1,'/images/a55ddd05-b161-4beb-9cb0-2e15f7cfeee7_Amoxicilline.jpeg'),(4,'3400936149814','Paracétamol en boîte de 8 gélules. Soulage la douleur et la fièvre.','2027-10-04',19,'Doliprane 1000mg',14.12,147,3,'/images/a8e57004-c254-4f49-8f41-694c9e8c0440_Doliprane 1000mg.jpg'),(5,'3400933481268','Ibuprofène en boîte de 14 comprimés. Anti-inflammatoire non stéroïdien.','2026-07-03',10,'Advil 400mg',47.67,43,3,'/images/3152da06-1e60-44e0-a7e5-bdaaa47e66df_Advil 400mg.jpg'),(6,'3400932822451','Complément alimentaire pour lutter contre la fatigue et la nervosité.','2027-01-01',14,'Magné B6',20.00,78,4,'/images/2ca56aca-e7b6-4e51-8539-f84edaa292bd_Magné B6.webp'),(7,'3400932598349','Vitamine C effervescente pour les états de fatigue passagère.','2028-12-04',2,'Vitamine C UPSA 1000mg',40.20,13,4,'/images/bc068403-fb09-49c2-8085-7633c8da2dde_Vitamine C UPSA 1000mg.jpg'),(8,'3400934079839','Traitement des symptômes nasaux et oculaires de la rhinite allergique.','2028-11-04',10,'Zyrtec Cetirizine 10mg',50.88,32,5,'/images/3f02b754-53a5-4089-9198-42442900cf2f_Zyrtec Cetirizine 10mg.jpg');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sale_items`
--

DROP TABLE IF EXISTS `sale_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sale_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `quantity` int NOT NULL,
  `unit_price` decimal(38,2) NOT NULL,
  `product_id` bigint NOT NULL,
  `sale_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK8g0sjiqs7tg055o06p6wawu39` (`product_id`),
  KEY `FK7tcpbc5c5mpnm8fl2phl8ep7l` (`sale_id`),
  CONSTRAINT `FK7tcpbc5c5mpnm8fl2phl8ep7l` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`),
  CONSTRAINT `FK8g0sjiqs7tg055o06p6wawu39` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sale_items`
--

LOCK TABLES `sale_items` WRITE;
/*!40000 ALTER TABLE `sale_items` DISABLE KEYS */;
INSERT INTO `sale_items` VALUES (1,2,45.60,1,1),(2,1,45.60,1,2),(3,1,45.50,3,3),(4,1,45.60,1,4),(5,1,45.50,3,4),(6,1,14.07,4,4),(7,1,47.67,5,4),(8,2,20.00,6,4),(9,1,40.20,7,4),(10,1,50.88,8,4),(11,1,14.07,4,5),(12,1,45.50,3,6),(13,1,14.07,4,6),(14,1,50.88,8,6),(15,1,47.67,5,7),(16,1,40.20,7,7),(17,1,50.88,8,7);
/*!40000 ALTER TABLE `sale_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sales`
--

DROP TABLE IF EXISTS `sales`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sales` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `client_name` varchar(255) DEFAULT NULL,
  `prescription_details` varchar(255) DEFAULT NULL,
  `sale_date` datetime(6) NOT NULL,
  `total_amount` decimal(38,2) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sales`
--

LOCK TABLES `sales` WRITE;
/*!40000 ALTER TABLE `sales` DISABLE KEYS */;
INSERT INTO `sales` VALUES (1,'Anonyme','','2026-07-04 12:04:17.435126',91.20),(2,'Anonyme','','2026-07-04 12:15:21.870505',45.60),(3,'Anonyme','','2026-07-04 12:21:45.698699',45.50),(4,'Fatim Zahra HiMMI','','2026-07-04 13:53:28.196238',283.92),(5,'Anonyme','','2026-07-04 14:52:30.724064',14.07),(6,'FATIMA','','2026-07-04 15:04:03.446609',110.45),(7,'fatima','','2026-07-04 15:08:01.911363',138.75);
/*!40000 ALTER TABLE `sales` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `stock_movements`
--

DROP TABLE IF EXISTS `stock_movements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `stock_movements` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `description` varchar(255) DEFAULT NULL,
  `movement_date` datetime(6) NOT NULL,
  `quantity` int NOT NULL,
  `type` varchar(255) NOT NULL,
  `product_id` bigint NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKjcaag8ogfjxpwmqypi1wfdaog` (`product_id`),
  CONSTRAINT `FKjcaag8ogfjxpwmqypi1wfdaog` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `stock_movements`
--

LOCK TABLES `stock_movements` WRITE;
/*!40000 ALTER TABLE `stock_movements` DISABLE KEYS */;
INSERT INTO `stock_movements` VALUES (1,'Ajustement manuel de stock (de 6 à 7)','2026-07-04 12:09:35.451088',1,'AJUSTEMENT',1),(2,'Sortie de stock (Vente Facture #FAC-2)','2026-07-04 12:15:21.890460',-1,'SORTIE',1),(3,'Sortie de stock (Vente Facture #FAC-3)','2026-07-04 12:21:45.711204',-1,'SORTIE',3),(4,'Ajustement manuel de stock (de 1 à 4)','2026-07-04 13:18:14.896173',3,'AJUSTEMENT',3),(5,'Entrée initiale de stock (Création de lot)','2026-07-04 13:42:06.035284',150,'ENTREE',4),(6,'Entrée initiale de stock (Création de lot)','2026-07-04 13:43:49.955338',45,'ENTREE',5),(7,'Entrée initiale de stock (Création de lot)','2026-07-04 13:45:10.725626',80,'ENTREE',6),(8,'Entrée initiale de stock (Création de lot)','2026-07-04 13:46:30.096188',15,'ENTREE',7),(9,'Entrée initiale de stock (Création de lot)','2026-07-04 13:48:08.387467',35,'ENTREE',8),(10,'Sortie de stock (Vente Facture #FAC-4)','2026-07-04 13:53:28.220057',-1,'SORTIE',1),(11,'Sortie de stock (Vente Facture #FAC-4)','2026-07-04 13:53:28.230694',-1,'SORTIE',3),(12,'Sortie de stock (Vente Facture #FAC-4)','2026-07-04 13:53:28.239093',-1,'SORTIE',4),(13,'Sortie de stock (Vente Facture #FAC-4)','2026-07-04 13:53:28.252015',-1,'SORTIE',5),(14,'Sortie de stock (Vente Facture #FAC-4)','2026-07-04 13:53:28.258454',-2,'SORTIE',6),(15,'Sortie de stock (Vente Facture #FAC-4)','2026-07-04 13:53:28.267673',-1,'SORTIE',7),(16,'Sortie de stock (Vente Facture #FAC-4)','2026-07-04 13:53:28.273699',-1,'SORTIE',8),(17,'Sortie de stock (Vente Facture #FAC-5)','2026-07-04 14:52:30.880131',-1,'SORTIE',4),(18,'Sortie de stock (Vente Facture #FAC-6)','2026-07-04 15:04:03.585018',-1,'SORTIE',3),(19,'Sortie de stock (Vente Facture #FAC-6)','2026-07-04 15:04:03.632531',-1,'SORTIE',4),(20,'Sortie de stock (Vente Facture #FAC-6)','2026-07-04 15:04:03.664744',-1,'SORTIE',8),(21,'Ajustement manuel de stock (de 5 à 7)','2026-07-04 15:07:36.818238',2,'AJUSTEMENT',1),(22,'Sortie de stock (Vente Facture #FAC-7)','2026-07-04 15:08:01.939569',-1,'SORTIE',5),(23,'Sortie de stock (Vente Facture #FAC-7)','2026-07-04 15:08:01.956875',-1,'SORTIE',7),(24,'Sortie de stock (Vente Facture #FAC-7)','2026-07-04 15:08:01.977822',-1,'SORTIE',8);
/*!40000 ALTER TABLE `stock_movements` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `full_name` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` varchar(255) NOT NULL,
  `username` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKr43af9ap4edm43mmtq01oddj6` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Administrateur VitalStock','admin','ADMIN','admin'),(2,'Manager VitalStock','manager','MANAGER','manager'),(3,'Vendeur VitalStock','vendeur','SELLER','vendeur');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-07-05 13:13:44
