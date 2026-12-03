-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1:3307
-- Tiempo de generación: 04-12-2026 a las 00:48:14
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sabor_estilo`
--

DELIMITER $$
--
-- Procedimientos
--
CREATE DEFINER=`root`@`localhost` PROCEDURE `Listareservas` ()   select fechareserva,nombres,nombremessa,horainicio,motivo,tipopago
from mesa,cliente,reserva
where idcliente=cliente and idmesa=mesa$$

DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `cliente`
--

CREATE TABLE `cliente` (
  `idcliente` int(11) NOT NULL,
  `dni` varchar(8) NOT NULL,
  `nombres` varchar(200) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `correo` varchar(100) NOT NULL,
  `fechasistema` date NOT NULL,
  `usuario` int(2) NOT NULL,
  `estadocliente` int(2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `cliente`
--

INSERT INTO `cliente` (`idcliente`, `dni`, `nombres`, `telefono`, `correo`, `fechasistema`, `usuario`, `estadocliente`) VALUES
(1, '41322161', 'LUIS LOPEZ', '989898904', 'llopez@gmail.com', '2025-07-01', 1, 1),
(2, '41542378', 'AMELIA VILLARAN BELLIDO', '987654389', 'susanita@gmail.com', '2025-07-23', 1, 1),
(8, '32323234', 'CESAR AUGUSTO', '080905791', 'carlo222s@hotmail.com', '2025-07-26', 1, 1),
(16, '35343477', 'AMERICO BERTIS', '455454577', 'dadads@hotmail.com', '2025-07-26', 1, 1),
(18, '56322161', 'MARIO RUIZ', '878787878', 'carlo23s@hotmail.com', '2025-07-26', 1, 1),
(19, '12309878', 'MARIA BELISARIO', '545557890', 'maria@gmail.com', '2025-11-29', 1, 1),
(20, '98635245', 'percyrsbook', '999999999', 'percyrsbook@gmail.com', '2026-11-30', 1, 1),
(23, '07678997', 'Percy Ruiz Seminario', '910089459', 'percy@gmail.com', '2026-11-30', 1, 1),
(29, '08798543', 'Ernesto Risoto', '910089457', 'ernesto@correo.com', '2026-11-30', 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `horario`
--

CREATE TABLE `horario` (
  `id` int(11) NOT NULL,
  `apertura` time NOT NULL,
  `cierre` time NOT NULL,
  `findesemana` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `horario`
--

INSERT INTO `horario` (`id`, `apertura`, `cierre`, `findesemana`) VALUES
(1, '08:00:00', '22:00:00', 0);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `mesa`
--

CREATE TABLE `mesa` (
  `idmesa` int(11) NOT NULL,
  `codigoinventario` varchar(10) NOT NULL,
  `nombremessa` varchar(10) NOT NULL,
  `descripcionmesa` varchar(150) NOT NULL,
  `ubicacionmesa` varchar(100) NOT NULL,
  `cantidadsillas` int(2) NOT NULL,
  `fecharegistro` date NOT NULL,
  `usuario` int(2) NOT NULL,
  `estadouso` int(2) NOT NULL,
  `estadogeneral` int(2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `mesa`
--

INSERT INTO `mesa` (`idmesa`, `codigoinventario`, `nombremessa`, `descripcionmesa`, `ubicacionmesa`, `cantidadsillas`, `fecharegistro`, `usuario`, `estadouso`, `estadogeneral`) VALUES
(1, '100725-1', 'Mesa 01', 'Mesa de Vidrio templado', 'Ventana izquierda', 6, '2025-07-10', 1, 3, 1),
(2, '100725-2', 'Mesa 02', 'Mesa de madera Caoba', 'Centro del ambiente', 4, '2025-07-10', 1, 3, 1),
(4, 'INV-003', 'Mesa-03', 'Mesa operativa del salón', 'Salón Principal', 8, '2026-11-29', 1, 3, 1),
(5, 'INV-004', 'Mesa-04', 'Mesa operativa del salón', 'Ventana derecha', 4, '2026-11-29', 1, 3, 1),
(6, 'INV-005', 'Mesa-05', 'Mesa operativa del salón', 'Terraza', 4, '2026-11-29', 1, 1, 1),
(7, 'INV-006', 'MESA-06', 'Ventana izquierda', 'Salón Principal', 4, '2026-11-29', 1, 1, 1),
(8, 'INV-007', 'MESA-07', 'Mesa del Salón Principal', 'Salón Principal', 4, '2026-11-29', 1, 3, 1),
(9, 'INV-008', 'MESA-08', 'Mesa operativa del salón', 'Salón Principal', 8, '2026-11-30', 1, 1, 1),
(10, 'INV-009', 'MESA-09', 'Mesa operativa del salón', 'Salón Principal', 4, '2026-11-30', 1, 1, 1),
(11, 'INV-010', 'MESA-10', 'Mesa operativa del salón', 'Salón Principal', 4, '2026-11-30', 1, 1, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `platos`
--

CREATE TABLE `platos` (
  `idplato` int(11) NOT NULL,
  `nombreplato` varchar(100) NOT NULL,
  `categoria` varchar(100) NOT NULL,
  `estadoplato` int(2) NOT NULL,
  `precio` decimal(8,2) NOT NULL DEFAULT 38.00
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `platos`
--

INSERT INTO `platos` (`idplato`, `nombreplato`, `categoria`, `estadoplato`, `precio`) VALUES
(1, 'Ceviche de conchas Negras y mariscos', 'Afrodisiaco abc', 1, 45.00),
(6, 'Lomo Saltado', 'Plato a la carta', 1, 35.00),
(7, 'Carapulcra', 'plato tipico', 1, 30.00),
(9, 'Pizza', 'Especialidad', 1, 38.00),
(10, 'Parrilla Mixta', 'Plato a la carta', 1, 38.00),
(11, 'Ají de Gallina', 'Plato típico', 1, 28.00),
(12, 'Anticuchos', 'Plato típico', 1, 24.00),
(13, 'Arroz con Mariscos', 'Comida Marina', 1, 42.00),
(14, 'Arroz con Pato', 'Plato típico', 1, 36.00),
(15, 'Bife de Chorizo', 'Carnes', 1, 48.00),
(16, 'Causa Rellena', 'Plato a la carta', 1, 22.00),
(17, 'Ceviche Mixto', 'Comida Marina', 1, 38.00),
(18, 'Chicharrón de Pescado', 'Comida Marina', 1, 34.00),
(19, 'Jalea Mixta', 'Comida Marina', 1, 46.00),
(20, 'Milanesa de Pollo', 'Plato a la carta', 1, 27.00),
(21, 'Seco de Res', 'Plato típico', 1, 32.00),
(22, 'Tacu Tacu', 'Plato típico', 1, 30.00),
(23, 'Tallarines Verdes', 'Plato a la carta', 1, 29.00),
(24, 'Tiradito de Ají Amarillo', 'Comida Marina', 1, 35.00),
(25, 'Tomahawk Prime', 'Carnes', 1, 75.00),
(26, 'Postre Limeño', 'Postres', 1, 14.00),
(27, 'Tres Leches', 'Postres', 1, 14.00);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `reserva`
--

CREATE TABLE `reserva` (
  `idreserva` int(11) NOT NULL,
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
  `estadoreserva` int(2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `reserva`
--

INSERT INTO `reserva` (`idreserva`, `cliente`, `mesa`, `fechareserva`, `horainicio`, `horafin`, `cantidadpersonas`, `motivo`, `tipopago`, `fechasistema`, `usuario`, `estadoreserva`) VALUES
(6, 20, 1, '2026-11-30', '13:00', '14:00', 6, 'Bife de Chorizo (1 hora) - percyrsbook', 'Pendiente', '2026-11-30', 1, 1),
(7, 20, 2, '2026-11-30', '16:00', '17:00', 4, 'Ceviche Mixto (1 hora) - percyrsbook', 'Plín', '2026-11-30', 1, 1),
(8, 20, 4, '2026-11-30', '17:10', '19:10', 8, 'Ají de Gallina (2 horas) - percyrsbook', 'PayPal', '2026-11-30', 1, 1),
(9, 20, 5, '2026-11-30', '20:00', '21:00', 4, 'Arroz con Mariscos (1 hora) - percyrsbook', 'Plín', '2026-11-30', 1, 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `cliente`
--
ALTER TABLE `cliente`
  ADD PRIMARY KEY (`idcliente`),
  ADD UNIQUE KEY `dni` (`dni`),
  ADD UNIQUE KEY `telefono` (`telefono`),
  ADD UNIQUE KEY `correo` (`correo`);

--
-- Indices de la tabla `horario`
--
ALTER TABLE `horario`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `mesa`
--
ALTER TABLE `mesa`
  ADD PRIMARY KEY (`idmesa`),
  ADD UNIQUE KEY `nombremessa` (`nombremessa`),
  ADD UNIQUE KEY `codigoinventario` (`codigoinventario`);

--
-- Indices de la tabla `platos`
--
ALTER TABLE `platos`
  ADD PRIMARY KEY (`idplato`),
  ADD UNIQUE KEY `nombreplato` (`nombreplato`);

--
-- Indices de la tabla `reserva`
--
ALTER TABLE `reserva`
  ADD PRIMARY KEY (`idreserva`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `cliente`
--
ALTER TABLE `cliente`
  MODIFY `idcliente` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT de la tabla `horario`
--
ALTER TABLE `horario`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `mesa`
--
ALTER TABLE `mesa`
  MODIFY `idmesa` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT de la tabla `platos`
--
ALTER TABLE `platos`
  MODIFY `idplato` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT de la tabla `reserva`
--
ALTER TABLE `reserva`
  MODIFY `idreserva` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
