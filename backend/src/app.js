const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 4000;

// Middlewares
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
}));
app.use(cors({
    origin: function (origin, callback) {
        if (!origin) return callback(null, true);
        const allowedOrigins = ['http://localhost:5173', 'https://dha-san.nortedesantander.gov.co'];
        if (allowedOrigins.indexOf(origin) !== -1 || origin.endsWith('.nortedesantander.gov.co')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to the Indicadores API' });
});

// Import Routes
const authRoutes = require('./routes/auth.routes');
const secretariasRoutes = require('./routes/secretarias');
const indicadoresRoutes = require('./routes/indicadores.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
// const userRoutes = require('./routes/user.routes');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/secretarias', secretariasRoutes);
app.use('/api/roles', require('./routes/roles'));
app.use('/api/municipios', require('./routes/municipios.routes'));
app.use('/api/zonas', require('./routes/zonas.routes'));
app.use('/api/users', require('./routes/users.routes'));
app.use('/api/indicadores', indicadoresRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/carrusel', require('./routes/carrusel.routes'));

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: true,
        message: err.message || 'Internal Server Error'
    });
});

// Start Server
if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
}

module.exports = app;
