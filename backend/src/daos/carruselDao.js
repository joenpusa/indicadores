const pool = require('../config/db');

const DEFAULT_SLIDES = [
    {
        titulo: 'Análisis Estratégico de Datos',
        subtitulo: 'Monitoreo integral de indicadores para la Garantía Progresiva del Derecho Humano a la Alimentación en Norte de Santander.',
        imagen_url: '/images/carousel/analisis_datos.png',
        enlace_url: '/indicadores/tipo/Disponibilidad',
        texto_boton: 'Explorar Disponibilidad',
        orden: 1,
        es_activo: 1
    },
    {
        titulo: 'Gestión y Planificación Territorial',
        subtitulo: 'Información georreferenciada por municipio, infraestructura productiva y dinámicas socioeconómicas de las 6 subregiones.',
        imagen_url: '/images/carousel/gestion_territorial.png',
        enlace_url: '/indicadores/tipo/Accesibilidad',
        texto_boton: 'Ver Accesibilidad',
        orden: 2,
        es_activo: 1
    },
    {
        titulo: 'Toma de Decisiones Basada en Evidencia',
        subtitulo: 'Articulación intersectorial de las secretarías departamentales para fortalecer la Seguridad Alimentaria y Nutricional.',
        imagen_url: '/images/carousel/toma_decisiones.png',
        enlace_url: '/indicadores/tipo/Sostenibilidad',
        texto_boton: 'Consultar Indicadores',
        orden: 3,
        es_activo: 1
    }
];

class CarruselDAO {
    static initialized = false;

    static async ensureInitialized() {
        if (CarruselDAO.initialized) return;

        const [existingTables] = await pool.query("SHOW TABLES LIKE 'carrusel_imagenes'");
        const tableExisted = existingTables.length > 0;

        await pool.query(`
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
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
        `);

        if (!tableExisted) {
            const [countRows] = await pool.query('SELECT COUNT(*) as total FROM carrusel_imagenes');
            if (countRows[0].total === 0) {
                for (const slide of DEFAULT_SLIDES) {
                    await pool.query(
                        `INSERT INTO carrusel_imagenes
                        (titulo, subtitulo, imagen_url, enlace_url, texto_boton, orden, es_activo)
                        VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [
                            slide.titulo,
                            slide.subtitulo,
                            slide.imagen_url,
                            slide.enlace_url,
                            slide.texto_boton,
                            slide.orden,
                            slide.es_activo
                        ]
                    );
                }
            }
        }

        CarruselDAO.initialized = true;
    }

    static async getAll({ onlyActive = false } = {}) {
        await CarruselDAO.ensureInitialized();
        let sql = 'SELECT * FROM carrusel_imagenes';
        const params = [];
        if (onlyActive) {
            sql += ' WHERE es_activo = 1';
        }
        sql += ' ORDER BY orden ASC, id_carrusel ASC';
        const [rows] = await pool.query(sql, params);
        return rows;
    }

    static async getById(id) {
        await CarruselDAO.ensureInitialized();
        const [rows] = await pool.query('SELECT * FROM carrusel_imagenes WHERE id_carrusel = ?', [id]);
        return rows[0] || null;
    }

    static async getNextOrden() {
        await CarruselDAO.ensureInitialized();
        const [rows] = await pool.query('SELECT COALESCE(MAX(orden), 0) + 1 as nextOrden FROM carrusel_imagenes');
        return rows[0]?.nextOrden || 1;
    }

    static async create(data) {
        await CarruselDAO.ensureInitialized();
        const orden = data.orden !== undefined && data.orden !== null && data.orden !== ''
            ? parseInt(data.orden, 10)
            : await CarruselDAO.getNextOrden();
        const esActivo = data.es_activo === undefined ? 1 : (data.es_activo ? 1 : 0);

        const [result] = await pool.query(
            `INSERT INTO carrusel_imagenes
            (titulo, subtitulo, imagen_url, enlace_url, texto_boton, orden, es_activo)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                String(data.titulo || '').trim(),
                data.subtitulo ? String(data.subtitulo).trim() : null,
                String(data.imagen_url || '').trim(),
                data.enlace_url ? String(data.enlace_url).trim() : null,
                data.texto_boton ? String(data.texto_boton).trim() : null,
                orden,
                esActivo
            ]
        );
        return result.insertId;
    }

    static async update(id, data) {
        await CarruselDAO.ensureInitialized();
        const fields = [];
        const params = [];

        if (data.titulo !== undefined) {
            fields.push('titulo = ?');
            params.push(String(data.titulo).trim());
        }
        if (data.subtitulo !== undefined) {
            fields.push('subtitulo = ?');
            params.push(data.subtitulo ? String(data.subtitulo).trim() : null);
        }
        if (data.imagen_url !== undefined) {
            fields.push('imagen_url = ?');
            params.push(String(data.imagen_url).trim());
        }
        if (data.enlace_url !== undefined) {
            fields.push('enlace_url = ?');
            params.push(data.enlace_url ? String(data.enlace_url).trim() : null);
        }
        if (data.texto_boton !== undefined) {
            fields.push('texto_boton = ?');
            params.push(data.texto_boton ? String(data.texto_boton).trim() : null);
        }
        if (data.orden !== undefined && data.orden !== '') {
            fields.push('orden = ?');
            params.push(parseInt(data.orden, 10));
        }
        if (data.es_activo !== undefined) {
            fields.push('es_activo = ?');
            params.push(data.es_activo === true || data.es_activo === 1 || data.es_activo === '1' || data.es_activo === 'true' ? 1 : 0);
        }

        if (fields.length === 0) return false;
        params.push(id);

        await pool.query(`UPDATE carrusel_imagenes SET ${fields.join(', ')} WHERE id_carrusel = ?`, params);
        return true;
    }

    static async delete(id) {
        await CarruselDAO.ensureInitialized();
        const [result] = await pool.query('DELETE FROM carrusel_imagenes WHERE id_carrusel = ?', [id]);
        return result.affectedRows > 0;
    }

    static async reorder(items = []) {
        await CarruselDAO.ensureInitialized();
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            for (const item of items) {
                await connection.query(
                    'UPDATE carrusel_imagenes SET orden = ? WHERE id_carrusel = ?',
                    [parseInt(item.orden, 10), parseInt(item.id_carrusel, 10)]
                );
            }
            await connection.commit();
            return true;
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    }
}

module.exports = CarruselDAO;
