import React from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button } from 'react-bootstrap';
import { FaBars, FaUserCircle, FaGlobeAmericas } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';

const Navbar = ({ toggleSidebar }) => {
    const { user } = useAuth();
    const isAdmin = user && (user.rol_id === 1 || user.role === 1);

    return (
        <header className="bg-white border-bottom shadow-sm">
            <div className="gov-top-accent" />
            <nav className="navbar navbar-expand-lg navbar-light bg-white px-3 px-md-4 py-2 d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                    <button
                        className="btn btn-light border-0 text-dark p-2 rounded-3"
                        onClick={toggleSidebar}
                        title="Alternar menú lateral"
                    >
                        <FaBars className="fs-5" />
                    </button>

                    <div className="d-flex align-items-center gap-2">
                        <img
                            src="/images/escudo_gobernacion.png"
                            alt="Gobernación de Norte de Santander"
                            style={{ height: '34px', width: '34px', objectFit: 'contain' }}
                        />
                        <div className="d-none d-md-block lh-1">
                            <span className="fw-bold text-dark" style={{ fontSize: '0.92rem' }}>
                                Gobernación de Norte de Santander
                            </span>
                            <small className="d-block text-muted mt-1" style={{ fontSize: '0.73rem' }}>
                                Gestión Interna de Indicadores DHA-SAN
                            </small>
                        </div>
                    </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                    <Button
                        as={Link}
                        to="/"
                        variant="outline-primary"
                        size="sm"
                        className="rounded-pill px-3 d-flex align-items-center gap-2 fw-medium"
                    >
                        <FaGlobeAmericas size={13} />
                        <span className="d-none d-sm-inline">Portal Público</span>
                    </Button>

                    <div className="d-flex align-items-center gap-2 ps-2 border-start">
                        <div className="text-end d-none d-sm-block lh-1">
                            <div className="fw-semibold text-dark" style={{ fontSize: '0.86rem' }}>
                                {user ? (user.nombre || user.email) : 'Usuario'}
                            </div>
                            <Badge
                                bg={isAdmin ? 'primary' : 'secondary'}
                                className="fw-normal mt-1"
                                style={{ fontSize: '0.68rem' }}
                            >
                                {isAdmin ? 'Administrador' : (user?.tipo_permiso === 'editar' ? 'Editor' : 'Consulta')}
                            </Badge>
                        </div>
                        <FaUserCircle className="fs-3 text-gov-primary" />
                    </div>
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
