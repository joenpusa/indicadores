-- =====================================================================================
-- MIGRACIÓN A PRODUCCIÓN: TABLA Y SEMILLA INICIAL DEL CARRUSEL DINÁMICO
-- =====================================================================================
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS carrusel_imagenes (
    id_carrusel INT NOT NULL AUTO_INCREMENT,
    titulo VARCHAR(150) NOT NULL,
    subtitulo VARCHAR(300) DEFAULT NULL,
    imagen_url VARCHAR(500) NOT NULL,
    enlace_url VARCHAR(300) DEFAULT NULL,
    texto_boton VARCHAR(60) DEFAULT NULL,
    orden INT NOT NULL DEFAULT 1,
    es_activo TINYINT NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_carrusel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO carrusel_imagenes (titulo, subtitulo, imagen_url, enlace_url, texto_boton, orden, es_activo)
SELECT * FROM (
    SELECT
        'Análisis Estratégico de Datos' AS titulo,
        'Monitoreo integral de indicadores para la Garantía Progresiva del Derecho Humano a la Alimentación en Norte de Santander.' AS subtitulo,
        '/images/carousel/analisis_datos.png' AS imagen_url,
        '/indicadores/tipo/Disponibilidad' AS enlace_url,
        'Explorar Disponibilidad' AS texto_boton,
        1 AS orden,
        1 AS es_activo
    UNION ALL
    SELECT
        'Gestión y Planificación Territorial',
        'Información georreferenciada por municipio, infraestructura productiva y dinámicas socioeconómicas de las 6 subregiones.',
        '/images/carousel/gestion_territorial.png',
        '/indicadores/tipo/Accesibilidad',
        'Ver Accesibilidad',
        2,
        1
    UNION ALL
    SELECT
        'Toma de Decisiones Basada en Evidencia',
        'Articulación intersectorial de las secretarías departamentales para fortalecer la Seguridad Alimentaria y Nutricional.',
        '/images/carousel/toma_decisiones.png',
        '/indicadores/tipo/Sostenibilidad',
        'Consultar Indicadores',
        3,
        1
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM carrusel_imagenes LIMIT 1);
