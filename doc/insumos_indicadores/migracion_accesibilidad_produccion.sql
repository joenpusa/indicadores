-- =====================================================================================
-- MIGRACIÓN A PRODUCCIÓN: INDICADORES DE ACCESIBILIDAD ECONÓMICA (SAN NORTE DE SANTANDER)
-- Fuente: PROPUESTA INDICADORES ACCESIBILIDAD - Secretaría de Desarrollo Económico
-- Este script es transaccional y resuelve dinámicamente los IDs en producción (AUTO_INCREMENT).
-- =====================================================================================
SET NAMES utf8mb4;
START TRANSACTION;

-- 1. Resolver Secretaría de Desarrollo Económico y Municipio Capital (54001 - Cúcuta)
SET @id_sec := (SELECT id_secretaria FROM secretarias WHERE LOWER(nombre) LIKE '%desarrollo economico%' OR LOWER(nombre) LIKE '%desarrollo económico%' LIMIT 1);
SET @id_sec := COALESCE(@id_sec, 11);
SET @id_mun := (SELECT id_municipio FROM municipios WHERE codigo_municipio = '54001' LIMIT 1);

-- 2. Asegurar existencia de periodos anuales 2020-2025 sin duplicarlos
INSERT INTO periodos (tipo, anio, numero, fecha_inicio, fecha_fin)
SELECT 'anual', 2020, NULL, '2020-01-01', '2020-12-31' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE tipo = 'anual' AND anio = 2020 AND numero IS NULL);
SET @per_2020 := (SELECT id_periodo FROM periodos WHERE tipo = 'anual' AND anio = 2020 AND numero IS NULL ORDER BY id_periodo ASC LIMIT 1);
INSERT INTO periodos (tipo, anio, numero, fecha_inicio, fecha_fin)
SELECT 'anual', 2021, NULL, '2021-01-01', '2021-12-31' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE tipo = 'anual' AND anio = 2021 AND numero IS NULL);
SET @per_2021 := (SELECT id_periodo FROM periodos WHERE tipo = 'anual' AND anio = 2021 AND numero IS NULL ORDER BY id_periodo ASC LIMIT 1);
INSERT INTO periodos (tipo, anio, numero, fecha_inicio, fecha_fin)
SELECT 'anual', 2022, NULL, '2022-01-01', '2022-12-31' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE tipo = 'anual' AND anio = 2022 AND numero IS NULL);
SET @per_2022 := (SELECT id_periodo FROM periodos WHERE tipo = 'anual' AND anio = 2022 AND numero IS NULL ORDER BY id_periodo ASC LIMIT 1);
INSERT INTO periodos (tipo, anio, numero, fecha_inicio, fecha_fin)
SELECT 'anual', 2023, NULL, '2023-01-01', '2023-12-31' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE tipo = 'anual' AND anio = 2023 AND numero IS NULL);
SET @per_2023 := (SELECT id_periodo FROM periodos WHERE tipo = 'anual' AND anio = 2023 AND numero IS NULL ORDER BY id_periodo ASC LIMIT 1);
INSERT INTO periodos (tipo, anio, numero, fecha_inicio, fecha_fin)
SELECT 'anual', 2024, NULL, '2024-01-01', '2024-12-31' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE tipo = 'anual' AND anio = 2024 AND numero IS NULL);
SET @per_2024 := (SELECT id_periodo FROM periodos WHERE tipo = 'anual' AND anio = 2024 AND numero IS NULL ORDER BY id_periodo ASC LIMIT 1);
INSERT INTO periodos (tipo, anio, numero, fecha_inicio, fecha_fin)
SELECT 'anual', 2025, NULL, '2025-01-01', '2025-12-31' FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM periodos WHERE tipo = 'anual' AND anio = 2025 AND numero IS NULL);
SET @per_2025 := (SELECT id_periodo FROM periodos WHERE tipo = 'anual' AND anio = 2025 AND numero IS NULL ORDER BY id_periodo ASC LIMIT 1);

-- =====================================================================================
-- INDICADOR 1: Comportamiento PIB – Producción de Valor Agregado
-- =====================================================================================
INSERT INTO indicadores (id_secretaria, nombre, descripcion, unidad_base, es_activo, periodicidad, tipo_indicador, fuente_datos)
VALUES (@id_sec, 'Comportamiento PIB – Producción de Valor Agregado', 'Proporción de participación del departamento de Norte de Santander en el Producto Interno Bruto Nacional (2020-2025), crecimiento económico real anualizado y porcentaje de contribución.', 'Billones $ / %', 1, 'anual', 'Accesibilidad', 'agrupada');
SET @ind_1 := LAST_INSERT_ID();

INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_1, 'PIB Norte (billones $)', 'numero', 'Billones $', 0, 1, 1);
SET @var_1_1 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_1, 'PIB Colombia (billones $)', 'numero', 'Billones $', 0, 1, 2);
SET @var_1_2 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_1, '% de Participación', 'numero', '%', 0, 1, 3);
SET @var_1_3 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_1, 'Crecimiento real Norte de Santander', 'numero', '%', 0, 1, 4);
SET @var_1_4 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_1, 'Crecimiento real Colombia', 'numero', '%', 0, 1, 5);
SET @var_1_5 := LAST_INSERT_ID();

INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_1, @id_mun, @per_2020, 'DANE - Cuentas Departamentales');
SET @reg_1_2020 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_1_2020, @var_1_1, '15.6'),
  (@reg_1_2020, @var_1_2, '997.7'),
  (@reg_1_2020, @var_1_3, '1.56'),
  (@reg_1_2020, @var_1_4, '-6.2'),
  (@reg_1_2020, @var_1_5, '-7.2');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_1, @id_mun, @per_2021, 'DANE - Cuentas Departamentales');
SET @reg_1_2021 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_1_2021, @var_1_1, '18.6'),
  (@reg_1_2021, @var_1_2, '1192.6'),
  (@reg_1_2021, @var_1_3, '1.56'),
  (@reg_1_2021, @var_1_4, '10.7'),
  (@reg_1_2021, @var_1_5, '10.8');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_1, @id_mun, @per_2022, 'DANE - Cuentas Departamentales');
SET @reg_1_2022 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_1_2022, @var_1_1, '23.1'),
  (@reg_1_2022, @var_1_2, '1469.8'),
  (@reg_1_2022, @var_1_3, '1.57'),
  (@reg_1_2022, @var_1_4, '7.4'),
  (@reg_1_2022, @var_1_5, '7.3');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_1, @id_mun, @per_2023, 'DANE - Cuentas Departamentales');
SET @reg_1_2023 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_1_2023, @var_1_1, '25.3'),
  (@reg_1_2023, @var_1_2, '1591'),
  (@reg_1_2023, @var_1_3, '1.59'),
  (@reg_1_2023, @var_1_4, '1.3'),
  (@reg_1_2023, @var_1_5, '0.6');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_1, @id_mun, @per_2024, 'DANE - Cuentas Departamentales');
SET @reg_1_2024 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_1_2024, @var_1_1, '27.7'),
  (@reg_1_2024, @var_1_2, '1706.4'),
  (@reg_1_2024, @var_1_3, '1.62'),
  (@reg_1_2024, @var_1_4, '1.7'),
  (@reg_1_2024, @var_1_5, '1.5');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_1, @id_mun, @per_2025, 'DANE - Cuentas Departamentales (Preliminar)');
SET @reg_1_2025 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_1_2025, @var_1_1, '30.1'),
  (@reg_1_2025, @var_1_2, '1852.6'),
  (@reg_1_2025, @var_1_3, '1.62'),
  (@reg_1_2025, @var_1_4, '2.8'),
  (@reg_1_2025, @var_1_5, '2.6');

-- =====================================================================================
-- INDICADOR 2: Comportamiento PIB per cápita – Ingresos Promedio
-- =====================================================================================
INSERT INTO indicadores (id_secretaria, nombre, descripcion, unidad_base, es_activo, periodicidad, tipo_indicador, fuente_datos)
VALUES (@id_sec, 'Comportamiento PIB per cápita – Ingresos Promedio', 'Comparativo entre el ingreso promedio nacional (PIB per Cápita Colombia) y el promedio departamental (PIB per Cápita Norte de Santander) y relación de ingreso promedio (2020-2025).', 'Millones $ / %', 1, 'anual', 'Accesibilidad', 'agrupada');
SET @ind_2 := LAST_INSERT_ID();

INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_2, 'PIB per Cápita Norte de Santander (millones $)', 'numero', 'Millones $', 0, 1, 1);
SET @var_2_1 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_2, 'PIB per Cápita Colombia (millones $)', 'numero', 'Millones $', 0, 1, 2);
SET @var_2_2 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_2, 'Relación Ingreso Promedio (%)', 'numero', '%', 0, 1, 3);
SET @var_2_3 := LAST_INSERT_ID();

INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_2, @id_mun, @per_2020, 'DANE - PIB per cápita');
SET @reg_2_2020 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_2_2020, @var_2_1, '9.6'),
  (@reg_2_2020, @var_2_2, '19.79'),
  (@reg_2_2020, @var_2_3, '48.5');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_2, @id_mun, @per_2021, 'DANE - PIB per cápita');
SET @reg_2_2021 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_2_2021, @var_2_1, '11.3'),
  (@reg_2_2021, @var_2_2, '23.31'),
  (@reg_2_2021, @var_2_3, '48.5');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_2, @id_mun, @per_2022, 'DANE - PIB per cápita');
SET @reg_2_2022 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_2_2022, @var_2_1, '13.7'),
  (@reg_2_2022, @var_2_2, '28.3'),
  (@reg_2_2022, @var_2_3, '48.4');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_2, @id_mun, @per_2023, 'DANE - PIB per cápita');
SET @reg_2_2023 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_2_2023, @var_2_1, '14.9'),
  (@reg_2_2023, @var_2_2, '30.3'),
  (@reg_2_2023, @var_2_3, '49.2');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_2, @id_mun, @per_2024, 'DANE - PIB per cápita (Provisional)');
SET @reg_2_2024 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_2_2024, @var_2_1, '16.3'),
  (@reg_2_2024, @var_2_2, '32.4'),
  (@reg_2_2024, @var_2_3, '50.4');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_2, @id_mun, @per_2025, 'DANE - PIB per cápita (Preliminar)');
SET @reg_2_2025 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_2_2025, @var_2_1, '17.6'),
  (@reg_2_2025, @var_2_2, '34.9'),
  (@reg_2_2025, @var_2_3, '50.4');

-- =====================================================================================
-- INDICADOR 3: Comportamiento del Sector Trabajo – Empleabilidad Norte de Santander
-- =====================================================================================
INSERT INTO indicadores (id_secretaria, nombre, descripcion, unidad_base, es_activo, periodicidad, tipo_indicador, fuente_datos)
VALUES (@id_sec, 'Comportamiento del Sector Trabajo – Empleabilidad Norte de Santander', 'Comportamiento del mercado laboral a escala territorial (Norte de Santander) y nacional (Colombia): Tasa Global de Participación (TGP), Tasa de Ocupación (TO), Tasa de Desempleo (TD) e Informalidad desagregadas por sexo y total (2020-2025).', '%', 1, 'anual', 'Accesibilidad', 'agrupada');
SET @ind_3 := LAST_INSERT_ID();

INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TGP Total Norte de Santander (%)', 'numero', '%', 0, 1, 1);
SET @var_3_1 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TGP Hombres Norte de Santander (%)', 'numero', '%', 0, 1, 2);
SET @var_3_2 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TGP Mujeres Norte de Santander (%)', 'numero', '%', 0, 1, 3);
SET @var_3_3 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TO Total Norte de Santander (%)', 'numero', '%', 0, 1, 4);
SET @var_3_4 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TO Hombres Norte de Santander (%)', 'numero', '%', 0, 1, 5);
SET @var_3_5 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TO Mujeres Norte de Santander (%)', 'numero', '%', 0, 1, 6);
SET @var_3_6 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TD Total Norte de Santander (%)', 'numero', '%', 0, 1, 7);
SET @var_3_7 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TD Hombres Norte de Santander (%)', 'numero', '%', 0, 1, 8);
SET @var_3_8 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TD Mujeres Norte de Santander (%)', 'numero', '%', 0, 1, 9);
SET @var_3_9 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'Informalidad Total Norte de Santander (%)', 'numero', '%', 0, 1, 10);
SET @var_3_10 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TGP Total Colombia (%)', 'numero', '%', 0, 1, 11);
SET @var_3_11 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TGP Hombres Colombia (%)', 'numero', '%', 0, 1, 12);
SET @var_3_12 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TGP Mujeres Colombia (%)', 'numero', '%', 0, 1, 13);
SET @var_3_13 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TO Total Colombia (%)', 'numero', '%', 0, 1, 14);
SET @var_3_14 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TO Hombres Colombia (%)', 'numero', '%', 0, 1, 15);
SET @var_3_15 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TO Mujeres Colombia (%)', 'numero', '%', 0, 1, 16);
SET @var_3_16 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TD Total Colombia (%)', 'numero', '%', 0, 1, 17);
SET @var_3_17 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TD Hombres Colombia (%)', 'numero', '%', 0, 1, 18);
SET @var_3_18 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'TD Mujeres Colombia (%)', 'numero', '%', 0, 1, 19);
SET @var_3_19 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'Informalidad Total Colombia (%)', 'numero', '%', 0, 1, 20);
SET @var_3_20 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'Informalidad Hombres Colombia (%)', 'numero', '%', 0, 1, 21);
SET @var_3_21 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_3, 'Informalidad Mujeres Colombia (%)', 'numero', '%', 0, 1, 22);
SET @var_3_22 := LAST_INSERT_ID();

INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_3, @id_mun, @per_2020, 'DANE - GEIH Mercado Laboral');
SET @reg_3_2020 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_3_2020, @var_3_1, '60.6'),
  (@reg_3_2020, @var_3_2, '75.4'),
  (@reg_3_2020, @var_3_3, '46.2'),
  (@reg_3_2020, @var_3_4, '48.5'),
  (@reg_3_2020, @var_3_5, '63.1'),
  (@reg_3_2020, @var_3_6, '34.3'),
  (@reg_3_2020, @var_3_7, '20'),
  (@reg_3_2020, @var_3_8, '17.4'),
  (@reg_3_2020, @var_3_9, '23.8'),
  (@reg_3_2020, @var_3_10, '68.2'),
  (@reg_3_2020, @var_3_11, '56.5'),
  (@reg_3_2020, @var_3_12, '68.8'),
  (@reg_3_2020, @var_3_13, '44.9'),
  (@reg_3_2020, @var_3_14, '44.5'),
  (@reg_3_2020, @var_3_15, '56.2'),
  (@reg_3_2020, @var_3_16, '33.5'),
  (@reg_3_2020, @var_3_17, '21.2'),
  (@reg_3_2020, @var_3_18, '18.3'),
  (@reg_3_2020, @var_3_19, '25.4'),
  (@reg_3_2020, @var_3_20, '56.8'),
  (@reg_3_2020, @var_3_21, '59.5'),
  (@reg_3_2020, @var_3_22, '56.5');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_3, @id_mun, @per_2021, 'DANE - GEIH Mercado Laboral');
SET @reg_3_2021 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_3_2021, @var_3_1, '60.6'),
  (@reg_3_2021, @var_3_2, '75.8'),
  (@reg_3_2021, @var_3_3, '46.1'),
  (@reg_3_2021, @var_3_4, '51.7'),
  (@reg_3_2021, @var_3_5, '66.8'),
  (@reg_3_2021, @var_3_6, '37.3'),
  (@reg_3_2021, @var_3_7, '14.5'),
  (@reg_3_2021, @var_3_8, '12.1'),
  (@reg_3_2021, @var_3_9, '18'),
  (@reg_3_2021, @var_3_10, '69.4'),
  (@reg_3_2021, @var_3_11, '61'),
  (@reg_3_2021, @var_3_12, '74.4'),
  (@reg_3_2021, @var_3_13, '48.4'),
  (@reg_3_2021, @var_3_14, '51.6'),
  (@reg_3_2021, @var_3_15, '65.1'),
  (@reg_3_2021, @var_3_16, '38.9'),
  (@reg_3_2021, @var_3_17, '15.4'),
  (@reg_3_2021, @var_3_18, '12.5'),
  (@reg_3_2021, @var_3_19, '19.6'),
  (@reg_3_2021, @var_3_20, '58.4'),
  (@reg_3_2021, @var_3_21, '61.8'),
  (@reg_3_2021, @var_3_22, '57.9');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_3, @id_mun, @per_2022, 'DANE - GEIH Mercado Laboral');
SET @reg_3_2022 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_3_2022, @var_3_1, '60.1'),
  (@reg_3_2022, @var_3_2, '75.1'),
  (@reg_3_2022, @var_3_3, '45.9'),
  (@reg_3_2022, @var_3_4, '52.8'),
  (@reg_3_2022, @var_3_5, '67.8'),
  (@reg_3_2022, @var_3_6, '38.6'),
  (@reg_3_2022, @var_3_7, '12.1'),
  (@reg_3_2022, @var_3_8, '9.7'),
  (@reg_3_2022, @var_3_9, '15.9'),
  (@reg_3_2022, @var_3_10, '64.8'),
  (@reg_3_2022, @var_3_11, '63.6'),
  (@reg_3_2022, @var_3_12, '76.6'),
  (@reg_3_2022, @var_3_13, '51.4'),
  (@reg_3_2022, @var_3_14, '56.5'),
  (@reg_3_2022, @var_3_15, '69.7'),
  (@reg_3_2022, @var_3_16, '44.1'),
  (@reg_3_2022, @var_3_17, '11.1'),
  (@reg_3_2022, @var_3_18, '9'),
  (@reg_3_2022, @var_3_19, '14.2'),
  (@reg_3_2022, @var_3_20, '57.8'),
  (@reg_3_2022, @var_3_21, '58.3'),
  (@reg_3_2022, @var_3_22, '52.8');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_3, @id_mun, @per_2023, 'DANE - GEIH Mercado Laboral');
SET @reg_3_2023 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_3_2023, @var_3_1, '59.4'),
  (@reg_3_2023, @var_3_2, '74.2'),
  (@reg_3_2023, @var_3_3, '45.4'),
  (@reg_3_2023, @var_3_4, '52.9'),
  (@reg_3_2023, @var_3_5, '67.2'),
  (@reg_3_2023, @var_3_6, '39'),
  (@reg_3_2023, @var_3_7, '13.1'),
  (@reg_3_2023, @var_3_8, '9.6'),
  (@reg_3_2023, @var_3_9, '13.9'),
  (@reg_3_2023, @var_3_10, '62.4'),
  (@reg_3_2023, @var_3_11, '64.3'),
  (@reg_3_2023, @var_3_12, '76.8'),
  (@reg_3_2023, @var_3_13, '52.1'),
  (@reg_3_2023, @var_3_14, '57.7'),
  (@reg_3_2023, @var_3_15, '71.3'),
  (@reg_3_2023, @var_3_16, '46.3'),
  (@reg_3_2023, @var_3_17, '10.2'),
  (@reg_3_2023, @var_3_18, '7'),
  (@reg_3_2023, @var_3_19, '11.2'),
  (@reg_3_2023, @var_3_20, '55.8'),
  (@reg_3_2023, @var_3_21, '58.1'),
  (@reg_3_2023, @var_3_22, '53.9');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_3, @id_mun, @per_2024, 'DANE - GEIH Mercado Laboral');
SET @reg_3_2024 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_3_2024, @var_3_1, '59.6'),
  (@reg_3_2024, @var_3_2, '73.4'),
  (@reg_3_2024, @var_3_3, '45.6'),
  (@reg_3_2024, @var_3_4, '52.8'),
  (@reg_3_2024, @var_3_5, '67.2'),
  (@reg_3_2024, @var_3_6, '39.4'),
  (@reg_3_2024, @var_3_7, '11.4'),
  (@reg_3_2024, @var_3_8, '9.7'),
  (@reg_3_2024, @var_3_9, '13.8'),
  (@reg_3_2024, @var_3_10, '62.9'),
  (@reg_3_2024, @var_3_11, '63.9'),
  (@reg_3_2024, @var_3_12, '76.6'),
  (@reg_3_2024, @var_3_13, '52.3'),
  (@reg_3_2024, @var_3_14, '57.3'),
  (@reg_3_2024, @var_3_15, '70.1'),
  (@reg_3_2024, @var_3_16, '45.7'),
  (@reg_3_2024, @var_3_17, '10.4'),
  (@reg_3_2024, @var_3_18, '8.2'),
  (@reg_3_2024, @var_3_19, '12.7'),
  (@reg_3_2024, @var_3_20, '55.8'),
  (@reg_3_2024, @var_3_21, '57.6'),
  (@reg_3_2024, @var_3_22, '53.4');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_3, @id_mun, @per_2025, 'DANE - GEIH Mercado Laboral');
SET @reg_3_2025 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_3_2025, @var_3_1, '59.7'),
  (@reg_3_2025, @var_3_2, '77.2'),
  (@reg_3_2025, @var_3_3, '53.1'),
  (@reg_3_2025, @var_3_4, '52.9'),
  (@reg_3_2025, @var_3_5, '72.5'),
  (@reg_3_2025, @var_3_6, '47.8'),
  (@reg_3_2025, @var_3_7, '11.3'),
  (@reg_3_2025, @var_3_8, '9.5'),
  (@reg_3_2025, @var_3_9, '13.7'),
  (@reg_3_2025, @var_3_10, '63.5'),
  (@reg_3_2025, @var_3_11, '63.9'),
  (@reg_3_2025, @var_3_12, '76.8'),
  (@reg_3_2025, @var_3_13, '52.7'),
  (@reg_3_2025, @var_3_14, '58.6'),
  (@reg_3_2025, @var_3_15, '71.3'),
  (@reg_3_2025, @var_3_16, '46.3'),
  (@reg_3_2025, @var_3_17, '8.9'),
  (@reg_3_2025, @var_3_18, '7'),
  (@reg_3_2025, @var_3_19, '11.2'),
  (@reg_3_2025, @var_3_20, '58.2'),
  (@reg_3_2025, @var_3_21, '57.7'),
  (@reg_3_2025, @var_3_22, '52.5');

-- =====================================================================================
-- INDICADOR 4: Situación de Pobreza – Condiciones de vida
-- =====================================================================================
INSERT INTO indicadores (id_secretaria, nombre, descripcion, unidad_base, es_activo, periodicidad, tipo_indicador, fuente_datos)
VALUES (@id_sec, 'Situación de Pobreza – Condiciones de vida', 'Incidencia anual de Pobreza Monetaria, Pobreza Monetaria Extrema (GEIH - empalme metodológico CNPV 2018) y Pobreza Multidimensional (Encuesta de Calidad de Vida - ECV) para Norte de Santander y Colombia (2020-2025).', '%', 1, 'anual', 'Accesibilidad', 'agrupada');
SET @ind_4 := LAST_INSERT_ID();

INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_4, 'Pobreza Monetaria Norte de Santander (%)', 'numero', '%', 0, 1, 1);
SET @var_4_1 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_4, 'Pobreza Monetaria Colombia (%)', 'numero', '%', 0, 1, 2);
SET @var_4_2 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_4, 'Pobreza Extrema Norte de Santander (%)', 'numero', '%', 0, 1, 3);
SET @var_4_3 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_4, 'Pobreza Extrema Colombia (%)', 'numero', '%', 0, 1, 4);
SET @var_4_4 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_4, 'Pobreza Multidimensional Norte de Santander (%)', 'numero', '%', 0, 1, 5);
SET @var_4_5 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_4, 'Pobreza Multidimensional Colombia (%)', 'numero', '%', 0, 1, 6);
SET @var_4_6 := LAST_INSERT_ID();

INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_4, @id_mun, @per_2020, 'DANE - GEIH y ECV');
SET @reg_4_2020 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_4_2020, @var_4_1, '51.9'),
  (@reg_4_2020, @var_4_2, '42.5'),
  (@reg_4_2020, @var_4_3, '19.4'),
  (@reg_4_2020, @var_4_4, '15.1'),
  (@reg_4_2020, @var_4_5, '23.6'),
  (@reg_4_2020, @var_4_6, '18.1');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_4, @id_mun, @per_2021, 'DANE - GEIH y ECV');
SET @reg_4_2021 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_4_2021, @var_4_1, '49.1'),
  (@reg_4_2021, @var_4_2, '39.7'),
  (@reg_4_2021, @var_4_3, '17.9'),
  (@reg_4_2021, @var_4_4, '13.7'),
  (@reg_4_2021, @var_4_5, '21.4'),
  (@reg_4_2021, @var_4_6, '16');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_4, @id_mun, @per_2022, 'DANE - GEIH y ECV');
SET @reg_4_2022 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_4_2022, @var_4_1, '44.8'),
  (@reg_4_2022, @var_4_2, '36.6'),
  (@reg_4_2022, @var_4_3, '14.7'),
  (@reg_4_2022, @var_4_4, '13.8'),
  (@reg_4_2022, @var_4_5, '18.5'),
  (@reg_4_2022, @var_4_6, '12.9');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_4, @id_mun, @per_2023, 'DANE - GEIH y ECV');
SET @reg_4_2023 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_4_2023, @var_4_1, '38.8'),
  (@reg_4_2023, @var_4_2, '34.6'),
  (@reg_4_2023, @var_4_3, '10.4'),
  (@reg_4_2023, @var_4_4, '12.6'),
  (@reg_4_2023, @var_4_5, '18.4'),
  (@reg_4_2023, @var_4_6, '12.1');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_4, @id_mun, @per_2024, 'DANE - GEIH y ECV');
SET @reg_4_2024 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_4_2024, @var_4_1, '35.3'),
  (@reg_4_2024, @var_4_2, '31.8'),
  (@reg_4_2024, @var_4_3, '8.8'),
  (@reg_4_2024, @var_4_4, '11.7'),
  (@reg_4_2024, @var_4_5, '15.6'),
  (@reg_4_2024, @var_4_6, '11.5');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_4, @id_mun, @per_2025, 'DANE - GEIH y ECV');
SET @reg_4_2025 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_4_2025, @var_4_1, '33.7'),
  (@reg_4_2025, @var_4_2, '28'),
  (@reg_4_2025, @var_4_3, '7.9'),
  (@reg_4_2025, @var_4_4, '9.6'),
  (@reg_4_2025, @var_4_5, '13.3'),
  (@reg_4_2025, @var_4_6, '9.9');

-- =====================================================================================
-- INDICADOR 5: Índice de Precios al Consumidor (IPC) – Ingresos
-- =====================================================================================
INSERT INTO indicadores (id_secretaria, nombre, descripcion, unidad_base, es_activo, periodicidad, tipo_indicador, fuente_datos)
VALUES (@id_sec, 'Índice de Precios al Consumidor (IPC) – Ingresos', 'Variación anual del Índice de Precios al Consumidor (IPC) a corte junio (DANE, 2020-2025), comparando el nivel nacional (Colombia) con Cúcuta A.M. como referencia departamental de Norte de Santander.', '%', 1, 'anual', 'Accesibilidad', 'agrupada');
SET @ind_5 := LAST_INSERT_ID();

INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_5, 'IPC Norte de Santander - Cúcuta A.M. (%)', 'numero', '%', 0, 1, 1);
SET @var_5_1 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_5, 'IPC Colombia (%)', 'numero', '%', 0, 1, 2);
SET @var_5_2 := LAST_INSERT_ID();

INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_5, @id_mun, @per_2020, 'DANE - Boletín Técnico IPC Corte Junio');
SET @reg_5_2020 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_5_2020, @var_5_1, '3.1'),
  (@reg_5_2020, @var_5_2, '2.19');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_5, @id_mun, @per_2021, 'DANE - Boletín Técnico IPC Corte Junio');
SET @reg_5_2021 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_5_2021, @var_5_1, '4.15'),
  (@reg_5_2021, @var_5_2, '3.63');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_5, @id_mun, @per_2022, 'DANE - Boletín Técnico IPC Corte Junio');
SET @reg_5_2022 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_5_2022, @var_5_1, '13.6'),
  (@reg_5_2022, @var_5_2, '9.67');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_5, @id_mun, @per_2023, 'DANE - Boletín Técnico IPC Corte Junio');
SET @reg_5_2023 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_5_2023, @var_5_1, '13.5'),
  (@reg_5_2023, @var_5_2, '12.13');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_5, @id_mun, @per_2024, 'DANE - Boletín Técnico IPC Corte Junio');
SET @reg_5_2024 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_5_2024, @var_5_1, '7.52'),
  (@reg_5_2024, @var_5_2, '7.18');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_5, @id_mun, @per_2025, 'DANE - Boletín Técnico IPC Corte Junio');
SET @reg_5_2025 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_5_2025, @var_5_1, '4.6'),
  (@reg_5_2025, @var_5_2, '4.82');

-- =====================================================================================
-- INDICADOR 6: Índice Departamental de Competitividad – Ecosistema Empresarial Norte de Santander
-- =====================================================================================
INSERT INTO indicadores (id_secretaria, nombre, descripcion, unidad_base, es_activo, periodicidad, tipo_indicador, fuente_datos)
VALUES (@id_sec, 'Índice Departamental de Competitividad – Ecosistema Empresarial Norte de Santander', 'Calificación general (0-10), puesto nacional entre 33 territorios y puntuaciones por pilares estratégicos del Índice Departamental de Competitividad (Consejo Privado de Competitividad y Universidad del Rosario, 2020-2025).', 'Puntaje (0-10)', 1, 'anual', 'Accesibilidad', 'agrupada');
SET @ind_6 := LAST_INSERT_ID();

INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Índice General IDC', 'numero', 'Puntos (0-10)', 0, 1, 1);
SET @var_6_1 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Puesto Nacional (de 33)', 'numero', 'Puesto', 0, 1, 2);
SET @var_6_2 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Infraestructura', 'numero', 'Puntos (0-10)', 0, 1, 3);
SET @var_6_3 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Salud', 'numero', 'Puntos (0-10)', 0, 1, 4);
SET @var_6_4 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Mercado Laboral', 'numero', 'Puntos (0-10)', 0, 1, 5);
SET @var_6_5 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Educación Básica y Media', 'numero', 'Puntos (0-10)', 0, 1, 6);
SET @var_6_6 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Sostenibilidad Ambiental', 'numero', 'Puntos (0-10)', 0, 1, 7);
SET @var_6_7 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Sistema Financiero', 'numero', 'Puntos (0-10)', 0, 1, 8);
SET @var_6_8 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Tamaño del Mercado', 'numero', 'Puntos (0-10)', 0, 1, 9);
SET @var_6_9 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Sofisticación y Diversificación', 'numero', 'Puntos (0-10)', 0, 1, 10);
SET @var_6_10 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_6, 'Pilar Instituciones', 'numero', 'Puntos (0-10)', 0, 1, 11);
SET @var_6_11 := LAST_INSERT_ID();

INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_6, @id_mun, @per_2020, 'CPC & Universidad del Rosario - IDC');
SET @reg_6_2020 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_6_2020, @var_6_1, '4.76'),
  (@reg_6_2020, @var_6_2, '14'),
  (@reg_6_2020, @var_6_3, '4.58'),
  (@reg_6_2020, @var_6_4, '5.64'),
  (@reg_6_2020, @var_6_5, '5.21'),
  (@reg_6_2020, @var_6_6, '6.75'),
  (@reg_6_2020, @var_6_7, '4.35'),
  (@reg_6_2020, @var_6_8, '3.52'),
  (@reg_6_2020, @var_6_9, '5.48'),
  (@reg_6_2020, @var_6_10, '7.35'),
  (@reg_6_2020, @var_6_11, '5.02');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_6, @id_mun, @per_2021, 'CPC & Universidad del Rosario - IDC');
SET @reg_6_2021 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_6_2021, @var_6_1, '4.74'),
  (@reg_6_2021, @var_6_2, '16'),
  (@reg_6_2021, @var_6_3, '4.71'),
  (@reg_6_2021, @var_6_4, '5.82'),
  (@reg_6_2021, @var_6_5, '4.78'),
  (@reg_6_2021, @var_6_6, '6.92'),
  (@reg_6_2021, @var_6_7, '4.12'),
  (@reg_6_2021, @var_6_8, '3.68'),
  (@reg_6_2021, @var_6_9, '5.32'),
  (@reg_6_2021, @var_6_10, '7.62'),
  (@reg_6_2021, @var_6_11, '5.15');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_6, @id_mun, @per_2022, 'CPC & Universidad del Rosario - IDC');
SET @reg_6_2022 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_6_2022, @var_6_1, '4.8'),
  (@reg_6_2022, @var_6_2, '14'),
  (@reg_6_2022, @var_6_3, '4.92'),
  (@reg_6_2022, @var_6_4, '6.05'),
  (@reg_6_2022, @var_6_5, '4.85'),
  (@reg_6_2022, @var_6_6, '7.15'),
  (@reg_6_2022, @var_6_7, '3.89'),
  (@reg_6_2022, @var_6_8, '3.85'),
  (@reg_6_2022, @var_6_9, '5.55'),
  (@reg_6_2022, @var_6_10, '7.95'),
  (@reg_6_2022, @var_6_11, '5.22');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_6, @id_mun, @per_2023, 'CPC & Universidad del Rosario - IDC');
SET @reg_6_2023 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_6_2023, @var_6_1, '4.82'),
  (@reg_6_2023, @var_6_2, '14'),
  (@reg_6_2023, @var_6_3, '5.11'),
  (@reg_6_2023, @var_6_4, '6.21'),
  (@reg_6_2023, @var_6_5, '4.92'),
  (@reg_6_2023, @var_6_6, '7.32'),
  (@reg_6_2023, @var_6_7, '3.76'),
  (@reg_6_2023, @var_6_8, '3.98'),
  (@reg_6_2023, @var_6_9, '5.64'),
  (@reg_6_2023, @var_6_10, '8.18'),
  (@reg_6_2023, @var_6_11, '5.38');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_6, @id_mun, @per_2024, 'CPC & Universidad del Rosario - IDC');
SET @reg_6_2024 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_6_2024, @var_6_1, '5.07'),
  (@reg_6_2024, @var_6_2, '14'),
  (@reg_6_2024, @var_6_3, '5.21'),
  (@reg_6_2024, @var_6_4, '6.35'),
  (@reg_6_2024, @var_6_5, '4.96'),
  (@reg_6_2024, @var_6_6, '7.41'),
  (@reg_6_2024, @var_6_7, '3.68'),
  (@reg_6_2024, @var_6_8, '4.08'),
  (@reg_6_2024, @var_6_9, '5.71'),
  (@reg_6_2024, @var_6_10, '8.32'),
  (@reg_6_2024, @var_6_11, '5.45');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_6, @id_mun, @per_2025, 'CPC & Universidad del Rosario - IDC');
SET @reg_6_2025 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_6_2025, @var_6_1, '5.28'),
  (@reg_6_2025, @var_6_2, '14'),
  (@reg_6_2025, @var_6_3, '5.32'),
  (@reg_6_2025, @var_6_4, '6.48'),
  (@reg_6_2025, @var_6_5, '5'),
  (@reg_6_2025, @var_6_6, '7.49'),
  (@reg_6_2025, @var_6_7, '3.59'),
  (@reg_6_2025, @var_6_8, '4.15'),
  (@reg_6_2025, @var_6_9, '5.77'),
  (@reg_6_2025, @var_6_10, '8.43'),
  (@reg_6_2025, @var_6_11, '5.53');

-- =====================================================================================
-- INDICADOR 7: Escala de Experiencia de Seguridad Alimentaria – FIES
-- =====================================================================================
INSERT INTO indicadores (id_secretaria, nombre, descripcion, unidad_base, es_activo, periodicidad, tipo_indicador, fuente_datos)
VALUES (@id_sec, 'Escala de Experiencia de Seguridad Alimentaria – FIES', 'Prevalencia de Inseguridad Alimentaria Moderada o Grave e Inseguridad Alimentaria Grave según la Escala FIES (FAO / DANE - Encuesta de Calidad de Vida, 2022-2025) para Norte de Santander y Colombia.', '%', 1, 'anual', 'Accesibilidad', 'agrupada');
SET @ind_7 := LAST_INSERT_ID();

INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_7, 'Inseguridad Moderada o Grave - Norte de Santander (%)', 'numero', '%', 0, 1, 1);
SET @var_7_1 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_7, 'Inseguridad Moderada o Grave - Colombia (%)', 'numero', '%', 0, 1, 2);
SET @var_7_2 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_7, 'Inseguridad Grave - Norte de Santander (%)', 'numero', '%', 0, 0, 3);
SET @var_7_3 := LAST_INSERT_ID();
INSERT INTO indicador_variables (id_indicador, nombre, tipo, unidad, es_dimension, es_obligatoria, orden)
VALUES (@ind_7, 'Inseguridad Grave - Colombia (%)', 'numero', '%', 0, 1, 4);
SET @var_7_4 := LAST_INSERT_ID();

INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_7, @id_mun, @per_2022, 'DANE - ECV Escala FIES');
SET @reg_7_2022 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_7_2022, @var_7_1, '25.8'),
  (@reg_7_2022, @var_7_2, '28.1'),
  (@reg_7_2022, @var_7_4, '5.1');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_7, @id_mun, @per_2023, 'DANE - ECV Escala FIES');
SET @reg_7_2023 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_7_2023, @var_7_1, '23.9'),
  (@reg_7_2023, @var_7_2, '26.1'),
  (@reg_7_2023, @var_7_3, '3.6'),
  (@reg_7_2023, @var_7_4, '4.8');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_7, @id_mun, @per_2024, 'DANE - ECV Escala FIES');
SET @reg_7_2024 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_7_2024, @var_7_1, '24.8'),
  (@reg_7_2024, @var_7_2, '25.5'),
  (@reg_7_2024, @var_7_3, '5.6'),
  (@reg_7_2024, @var_7_4, '5');
INSERT INTO indicador_registros (id_indicador, id_municipio, id_periodo, descripcion)
VALUES (@ind_7, @id_mun, @per_2025, 'DANE - ECV Escala FIES');
SET @reg_7_2025 := LAST_INSERT_ID();
INSERT INTO indicador_valores (id_registro, id_variable, valor) VALUES
  (@reg_7_2025, @var_7_1, '21.5'),
  (@reg_7_2025, @var_7_2, '21.1'),
  (@reg_7_2025, @var_7_3, '2.6'),
  (@reg_7_2025, @var_7_4, '3.4');

COMMIT;