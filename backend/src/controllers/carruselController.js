const fs = require('fs');
const path = require('path');
const CarruselDAO = require('../daos/carruselDao');

const UPLOADS_ROOT = path.join(__dirname, '../../uploads');

const removeLocalUploadedFile = (imagenUrl) => {
    if (!imagenUrl || typeof imagenUrl !== 'string') return;
    if (!imagenUrl.startsWith('/uploads/carousel/')) return;

    const relativePart = imagenUrl.replace(/^\/uploads\//, '');
    const fullPath = path.resolve(UPLOADS_ROOT, relativePart);
    // Verificar que el archivo resuelto permanezca dentro de la carpeta uploads
    if (!fullPath.startsWith(path.resolve(UPLOADS_ROOT))) return;

    fs.unlink(fullPath, (err) => {
        if (err && err.code !== 'ENOENT') {
            console.warn('No se pudo eliminar imagen anterior del carrusel:', err.message);
        }
    });
};

class CarruselController {
    static async listarPublico(req, res) {
        try {
            const slides = await CarruselDAO.getAll({ onlyActive: true });
            res.json(slides);
        } catch (error) {
            console.error('Error listando carrusel público:', error);
            res.status(500).json({ error: true, message: 'Error al obtener las imágenes del carrusel.' });
        }
    }

    static async listarAdmin(req, res) {
        try {
            const slides = await CarruselDAO.getAll({ onlyActive: false });
            res.json(slides);
        } catch (error) {
            console.error('Error listando carrusel admin:', error);
            res.status(500).json({ error: true, message: 'Error al obtener la configuración del carrusel.' });
        }
    }

    static async crear(req, res) {
        try {
            const { titulo, subtitulo, imagen_url, enlace_url, texto_boton, orden, es_activo } = req.body;

            if (!titulo || !String(titulo).trim()) {
                if (req.file) removeLocalUploadedFile(`/uploads/carousel/${req.file.filename}`);
                return res.status(400).json({ error: true, message: 'El título de la diapositiva es obligatorio.' });
            }

            let finalImageUrl = req.file
                ? `/uploads/carousel/${req.file.filename}`
                : (imagen_url ? String(imagen_url).trim() : '');

            if (!finalImageUrl) {
                return res.status(400).json({
                    error: true,
                    message: 'Debe subir un archivo de imagen o especificar una URL válida.'
                });
            }

            const parsedActive = es_activo === undefined
                ? 1
                : (es_activo === true || es_activo === 'true' || es_activo === 1 || es_activo === '1' ? 1 : 0);

            const id = await CarruselDAO.create({
                titulo,
                subtitulo,
                imagen_url: finalImageUrl,
                enlace_url,
                texto_boton,
                orden,
                es_activo: parsedActive
            });

            const created = await CarruselDAO.getById(id);
            res.status(201).json({ message: 'Imagen agregada al carrusel correctamente.', data: created });
        } catch (error) {
            console.error('Error creando slide carrusel:', error);
            res.status(500).json({ error: true, message: error.message || 'Error al crear la imagen del carrusel.' });
        }
    }

    static async actualizar(req, res) {
        try {
            const { id } = req.params;
            const existing = await CarruselDAO.getById(id);
            if (!existing) {
                if (req.file) removeLocalUploadedFile(`/uploads/carousel/${req.file.filename}`);
                return res.status(404).json({ error: true, message: 'Elemento del carrusel no encontrado.' });
            }

            const { titulo, subtitulo, imagen_url, enlace_url, texto_boton, orden, es_activo } = req.body;

            if (titulo !== undefined && !String(titulo).trim()) {
                if (req.file) removeLocalUploadedFile(`/uploads/carousel/${req.file.filename}`);
                return res.status(400).json({ error: true, message: 'El título no puede estar vacío.' });
            }

            const updatePayload = {};
            if (titulo !== undefined) updatePayload.titulo = titulo;
            if (subtitulo !== undefined) updatePayload.subtitulo = subtitulo;
            if (enlace_url !== undefined) updatePayload.enlace_url = enlace_url;
            if (texto_boton !== undefined) updatePayload.texto_boton = texto_boton;
            if (orden !== undefined) updatePayload.orden = orden;
            if (es_activo !== undefined) updatePayload.es_activo = es_activo;

            if (req.file) {
                updatePayload.imagen_url = `/uploads/carousel/${req.file.filename}`;
                if (existing.imagen_url && existing.imagen_url !== updatePayload.imagen_url) {
                    removeLocalUploadedFile(existing.imagen_url);
                }
            } else if (imagen_url !== undefined && String(imagen_url).trim() !== '') {
                const newUrl = String(imagen_url).trim();
                updatePayload.imagen_url = newUrl;
                if (existing.imagen_url && existing.imagen_url !== newUrl) {
                    removeLocalUploadedFile(existing.imagen_url);
                }
            }

            await CarruselDAO.update(id, updatePayload);
            const updated = await CarruselDAO.getById(id);
            res.json({ message: 'Diapositiva actualizada correctamente.', data: updated });
        } catch (error) {
            console.error('Error actualizando slide carrusel:', error);
            res.status(500).json({ error: true, message: error.message || 'Error al actualizar la imagen del carrusel.' });
        }
    }

    static async cambiarEstado(req, res) {
        try {
            const { id } = req.params;
            const existing = await CarruselDAO.getById(id);
            if (!existing) {
                return res.status(404).json({ error: true, message: 'Elemento del carrusel no encontrado.' });
            }
            const nuevoEstado = req.body.es_activo !== undefined
                ? (req.body.es_activo ? 1 : 0)
                : (existing.es_activo === 1 ? 0 : 1);

            await CarruselDAO.update(id, { es_activo: nuevoEstado });
            res.json({ message: 'Estado actualizado.', es_activo: nuevoEstado });
        } catch (error) {
            console.error('Error cambiando estado carrusel:', error);
            res.status(500).json({ error: true, message: 'Error al actualizar el estado.' });
        }
    }

    static async reordenar(req, res) {
        try {
            const items = req.body;
            if (!Array.isArray(items)) {
                return res.status(400).json({ error: true, message: 'Se esperaba una lista de elementos para reordenar.' });
            }
            await CarruselDAO.reorder(items);
            res.json({ message: 'Orden del carrusel actualizado correctamente.' });
        } catch (error) {
            console.error('Error reordenando carrusel:', error);
            res.status(500).json({ error: true, message: 'Error al reordenar el carrusel.' });
        }
    }

    static async eliminar(req, res) {
        try {
            const { id } = req.params;
            const existing = await CarruselDAO.getById(id);
            if (!existing) {
                return res.status(404).json({ error: true, message: 'Elemento del carrusel no encontrado.' });
            }

            await CarruselDAO.delete(id);
            removeLocalUploadedFile(existing.imagen_url);

            res.json({ message: 'Imagen eliminada del carrusel correctamente.' });
        } catch (error) {
            console.error('Error eliminando slide carrusel:', error);
            res.status(500).json({ error: true, message: 'Error al eliminar la imagen del carrusel.' });
        }
    }
}

module.exports = CarruselController;
