const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const CarruselController = require('../controllers/carruselController');
const verifyToken = require('../middlewares/auth.middleware');
const verifyAdmin = require('../middlewares/adminAuth.middleware');

const uploadDir = path.join(__dirname, '../../uploads/carousel');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
        const safeBase = path.basename(file.originalname || 'slide', ext)
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9_-]+/g, '_')
            .slice(0, 40) || 'slide';
        cb(null, `${Date.now()}_${safeBase}${ext}`);
    }
});

const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];

const upload = multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 }, // 8 MB máx
    fileFilter: (req, file, cb) => {
        if (allowedMimes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Formato de imagen no permitido. Use PNG, JPG, WEBP o AVIF.'));
        }
    }
});

// Ruta pública para la página de inicio
router.get('/public', CarruselController.listarPublico);

// Rutas exclusivas de Administrador
router.get('/', verifyToken, verifyAdmin, CarruselController.listarAdmin);
router.put('/reorder', verifyToken, verifyAdmin, CarruselController.reordenar);
router.post('/', verifyToken, verifyAdmin, upload.single('imagen'), CarruselController.crear);
router.put('/:id', verifyToken, verifyAdmin, upload.single('imagen'), CarruselController.actualizar);
router.patch('/:id/estado', verifyToken, verifyAdmin, CarruselController.cambiarEstado);
router.delete('/:id', verifyToken, verifyAdmin, CarruselController.eliminar);

module.exports = router;
