-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: 127.0.0.1    Database: sabor_estilo
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `cliente`
--

DROP TABLE IF EXISTS `cliente`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `cliente` (
  `idcliente` int(11) NOT NULL AUTO_INCREMENT,
  `dni` varchar(8) NOT NULL,
  `nombres` varchar(200) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `fechasistema` date NOT NULL,
  `usuario` int(2) NOT NULL,
  `estadocliente` int(2) NOT NULL,
  PRIMARY KEY (`idcliente`),
  UNIQUE KEY `dni` (`dni`),
  UNIQUE KEY `telefono` (`telefono`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cliente`
--

LOCK TABLES `cliente` WRITE;
/*!40000 ALTER TABLE `cliente` DISABLE KEYS */;
INSERT INTO `cliente` VALUES (1,'41322161','LUIS LOPEZ','989898904','llopez@gmail.com','2025-07-01',1,1),(2,'41542378','AMELIA VILLARAN BELLIDO','987654389','susanita@gmail.com','2025-07-23',1,1),(8,'32323234','CESAR AUGUSTO','080905791','carlo222s@hotmail.com','2025-07-26',1,1),(16,'35343477','AMERICO BERTIS','455454577','dadads@hotmail.com','2025-07-26',1,1),(18,'56322161','MARIO RUIZ','878787878','carlo23s@hotmail.com','2025-07-26',1,1),(19,'12309878','MARIA BELISARIO','545557890','maria@gmail.com','2025-11-29',1,1),(20,'98635245','percyrsbook','999999999','percyrsbook@gmail.com','2026-11-30',1,1),(23,'07678997','Percy Ruiz Seminario','910089459','percy@gmail.com','2026-11-30',1,1),(29,'08798543','Ernesto Risoto','910089457','ernesto@correo.com','2026-11-30',1,1);
/*!40000 ALTER TABLE `cliente` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `horario`
--

DROP TABLE IF EXISTS `horario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `horario` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `apertura` time NOT NULL,
  `cierre` time NOT NULL,
  `findesemana` tinyint(1) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `horario`
--

LOCK TABLES `horario` WRITE;
/*!40000 ALTER TABLE `horario` DISABLE KEYS */;
INSERT INTO `horario` VALUES (1,'08:00:00','23:59:00',0);
/*!40000 ALTER TABLE `horario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mesa`
--

DROP TABLE IF EXISTS `mesa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `mesa` (
  `idmesa` int(11) NOT NULL AUTO_INCREMENT,
  `codigoinventario` varchar(10) NOT NULL,
  `nombremessa` varchar(10) NOT NULL,
  `descripcionmesa` varchar(150) NOT NULL,
  `ubicacionmesa` varchar(100) NOT NULL,
  `cantidadsillas` int(2) NOT NULL,
  `fecharegistro` date NOT NULL,
  `usuario` int(2) NOT NULL,
  `estadouso` int(2) NOT NULL,
  `estadogeneral` int(2) NOT NULL,
  PRIMARY KEY (`idmesa`),
  UNIQUE KEY `nombremessa` (`nombremessa`),
  UNIQUE KEY `codigoinventario` (`codigoinventario`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mesa`
--

LOCK TABLES `mesa` WRITE;
/*!40000 ALTER TABLE `mesa` DISABLE KEYS */;
INSERT INTO `mesa` VALUES (1,'100725-1','Mesa 01','Mesa de Vidrio templado','Ventana izquierda',6,'2025-07-10',1,1,1),(2,'100725-2','Mesa 02','Mesa de madera Caoba','Centro del ambiente',4,'2025-07-10',1,1,1),(4,'INV-003','Mesa-03','Mesa operativa del salón','Salón Principal',8,'2026-11-29',1,1,1),(5,'INV-004','Mesa-04','Mesa operativa del salón','Ventana derecha',4,'2026-11-29',1,0,1),(6,'INV-005','Mesa-05','Mesa operativa del salón','Terraza',4,'2026-11-29',1,1,1),(7,'INV-006','MESA-06','Ventana izquierda','Salón Principal',4,'2026-11-29',1,1,1),(8,'INV-007','MESA-07','Mesa del Salón Principal','Salón Principal',4,'2026-11-29',1,1,1),(9,'INV-008','MESA-08','Mesa operativa del salón','Salón Principal',8,'2026-11-30',1,1,1),(10,'INV-009','MESA-09','Mesa operativa del salón','Salón Principal',4,'2026-11-30',1,1,1),(11,'INV-010','MESA-10','Mesa operativa del salón','Salón Principal',4,'2026-11-30',1,1,1);
/*!40000 ALTER TABLE `mesa` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `platos`
--

DROP TABLE IF EXISTS `platos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `platos` (
  `idplato` int(11) NOT NULL AUTO_INCREMENT,
  `nombreplato` varchar(100) NOT NULL,
  `categoria` varchar(100) NOT NULL,
  `estadoplato` int(2) NOT NULL,
  `precio` decimal(8,2) NOT NULL DEFAULT 38.00,
  PRIMARY KEY (`idplato`),
  UNIQUE KEY `nombreplato` (`nombreplato`)
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `platos`
--

LOCK TABLES `platos` WRITE;
/*!40000 ALTER TABLE `platos` DISABLE KEYS */;
INSERT INTO `platos` VALUES (1,'Ceviche de conchas Negras y mariscos','Afrodisiaco abc',1,45.00),(6,'Lomo Saltado','Plato a la carta',1,35.00),(7,'Carapulcra','plato tipico',1,30.00),(9,'Pizza','Especialidad',1,38.00),(10,'Parrilla Mixta','Plato a la carta',1,38.00),(11,'Ají de Gallina','Plato típico',1,28.00),(12,'Anticuchos','Plato típico',1,24.00),(13,'Arroz con Mariscos','Comida Marina',1,42.00),(14,'Arroz con Pato','Plato típico',1,36.00),(15,'Bife de Chorizo','Carnes',1,48.00),(16,'Causa Rellena','Plato a la carta',1,22.00),(17,'Ceviche Mixto','Comida Marina',1,38.00),(18,'Chicharrón de Pescado','Comida Marina',1,34.00),(19,'Jalea Mixta','Comida Marina',1,46.00),(20,'Milanesa de Pollo','Plato a la carta',1,27.00),(21,'Seco de Res','Plato típico',1,32.00),(22,'Tacu Tacu','Plato típico',1,30.00),(23,'Tallarines Verdes','Plato a la carta',1,29.00),(24,'Tiradito de Ají Amarillo','Comida Marina',1,35.00),(25,'Tomahawk Prime','Carnes',1,75.00),(26,'Postre Limeño','Postres',1,14.00),(27,'Tres Leches','Postres',1,14.00);
/*!40000 ALTER TABLE `platos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reserva`
--

DROP TABLE IF EXISTS `reserva`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `reserva` (
  `idreserva` int(11) NOT NULL AUTO_INCREMENT,
  `cliente` int(11) NOT NULL,
  `mesa` int(11) NOT NULL,
  `fechareserva` date NOT NULL,
  `horainicio` varchar(20) NOT NULL,
  `horafin` varchar(20) NOT NULL,
  `cantidadpersonas` int(2) NOT NULL,
  `motivo` varchar(200) NOT NULL,
  `tipopago` varchar(50) NOT NULL,
  `fechasistema` date NOT NULL,
  `usuario` int(2) NOT NULL,
  `estadoreserva` int(2) NOT NULL,
  PRIMARY KEY (`idreserva`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reserva`
--

LOCK TABLES `reserva` WRITE;
/*!40000 ALTER TABLE `reserva` DISABLE KEYS */;
INSERT INTO `reserva` VALUES (11,23,1,'2026-12-10','08:50','09:50',4,'Parrilla Mixta','Plín','2026-12-10',1,1),(12,29,5,'2026-12-10','10:17','11:17',4,'Lomo Saltado','Plín','2026-12-10',1,1),(13,2,10,'2026-12-10','12:40','13:40',4,'Parrilla Mixta (1 hora) - AMELIA VILLARAN BELLIDO','Plín','2026-12-10',1,1);
/*!40000 ALTER TABLE `reserva` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'sabor_estilo'
--
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'NO_AUTO_VALUE_ON_ZERO' */ ;
/*!50003 DROP PROCEDURE IF EXISTS `Listareservas` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `Listareservas`()
select fechareserva,nombres,nombremessa,horainicio,motivo,tipopago
from mesa,cliente,reserva
where idcliente=cliente and idmesa=mesa ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 17:48:18
