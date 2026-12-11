import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Spinner } from 'react-bootstrap';
import { FaArrowLeft, FaLock } from 'react-icons/fa';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { login } = useAuth();
    const { success, error } = useToast();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await login(email, password);
            success('Inicio de sesión exitoso', 'Bienvenido');
            navigate('/dashboard');
        } catch (err) {
            error(err.response?.data?.message || 'Credenciales inválidas o error de conexión', 'Error de Autenticación');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="d-flex flex-column vh-100 overflow-hidden">
            <div className="gov-top-accent" />

            <div className="d-flex flex-grow-1 overflow-hidden">
                {/* Columna Izquierda: Imagen institucional con identidad visual */}
                <div
                    className="col-md-7 d-none d-md-flex flex-column justify-content-between p-5 text-white position-relative"
                    style={{
                        backgroundImage: "url('/images/login-bg.png')",
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                    }}
                >
                    <div
                        style={{
                            position: 'absolute',
                            inset: 0,
                            background: 'linear-gradient(135deg, rgba(7, 21, 38, 0.88) 0%, rgba(13, 59, 102, 0.72) 100%)'
                        }}
                    />

                    <div className="position-relative" style={{ zIndex: 1 }}>
                        <img
                            src="/images/logo_gobernacion_blanco.png"
                            alt="Gobernación de Norte de Santander"
                            style={{ height: '62px', width: 'auto', objectFit: 'contain' }}
                        />
                    </div>

                    <div className="position-relative my-auto" style={{ zIndex: 1, maxWidth: '520px' }}>
                        <span className="badge bg-warning text-dark px-3 py-2 rounded-pill fw-semibold mb-3">
                            Plataforma Oficial DHA-SAN
                        </span>
                        <h1 className="fw-bold display-6 mb-3">
                            Sistema Departamental de Indicadores
                        </h1>
                        <p className="text-light opacity-75 mb-0" style={{ lineHeight: 1.6 }}>
                            Portal interno de cargue, validación y visualización estadística para el monitoreo de la Seguridad Alimentaria y Nutricional en los 40 municipios de Norte de Santander.
                        </p>
                    </div>

                    <div className="position-relative small text-white-50" style={{ zIndex: 1 }}>
                        Secretaría de las Tecnologías de la Información y las Comunicaciones
                    </div>
                </div>

                {/* Columna Derecha: Formulario de Acceso */}
                <div className="col-12 col-md-5 bg-white d-flex flex-column justify-content-between p-4 p-lg-5 shadow-lg overflow-auto">
                    <div>
                        <Button
                            variant="link"
                            className="text-decoration-none text-secondary p-0 d-inline-flex align-items-center gap-2 small fw-medium"
                            onClick={() => navigate('/')}
                        >
                            <FaArrowLeft size={12} /> Volver al Portal Público
                        </Button>
                    </div>

                    <div className="my-auto py-4 px-md-3">
                        <div className="text-center mb-4">
                            <img
                                src="/images/logo_gobernacion_color.png"
                                alt="Gobernación de Norte de Santander"
                                className="img-fluid mb-3"
                                style={{ maxHeight: '64px', objectFit: 'contain' }}
                            />
                            <h3 className="fw-bold text-dark mb-1">Acceso Institucional</h3>
                            <p className="text-muted small mb-0">
                                Ingrese sus credenciales para administrar indicadores y datos
                            </p>
                        </div>

                        <Form onSubmit={handleSubmit}>
                            <div className="form-floating mb-3">
                                <Form.Control
                                    type="email"
                                    id="floatingEmail"
                                    placeholder="funcionario@nortedesantander.gov.co"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                                <label htmlFor="floatingEmail">Correo Electrónico Institucional</label>
                            </div>

                            <div className="form-floating mb-4">
                                <Form.Control
                                    type="password"
                                    id="floatingPassword"
                                    placeholder="Contraseña"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <label htmlFor="floatingPassword">Contraseña</label>
                            </div>

                            <div className="d-grid">
                                <Button
                                    variant="primary"
                                    size="lg"
                                    type="submit"
                                    disabled={submitting}
                                    className="fw-semibold py-2 rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2"
                                >
                                    {submitting ? (
                                        <Spinner size="sm" animation="border" />
                                    ) : (
                                        <>
                                            <FaLock size={14} /> Ingresar al Sistema
                                        </>
                                    )}
                                </Button>
                            </div>
                        </Form>
                    </div>

                    <div className="text-center text-muted small">
                        <p className="mb-0">&copy; {new Date().getFullYear()} Gobernación de Norte de Santander.</p>
                        <span style={{ fontSize: '0.75rem' }}>Todos los derechos reservados • Versión 1.2</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
