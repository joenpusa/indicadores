import React from 'react';
import { Navbar, Container, Nav, Button } from 'react-bootstrap';
import { Link, NavLink } from 'react-router-dom';
import {
    FaSignInAlt, FaTachometerAlt, FaHome, FaSeedling,
    FaCheckCircle, FaWallet, FaLeaf
} from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';

const DIMENSION_LINKS = [
    { label: 'Disponibilidad', to: '/indicadores/tipo/Disponibilidad', icon: FaSeedling },
    { label: 'Adecuación', to: '/indicadores/tipo/Adecuación', icon: FaCheckCircle },
    { label: 'Accesibilidad', to: '/indicadores/tipo/Accesibilidad', icon: FaWallet },
    { label: 'Sostenibilidad', to: '/indicadores/tipo/Sostenibilidad', icon: FaLeaf }
];

const PublicNavbar = () => {
    const auth = useAuth();
    const user = auth?.user;

    return (
        <header className="sticky-top" style={{ zIndex: 1030 }}>
            <div className="gov-top-accent" />
            <Navbar variant="dark" expand="lg" className="public-navbar py-2">
                <Container fluid className="px-3 px-lg-4">
                    {/* Identidad Institucional Gobernación + Sistema */}
                    <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-3 py-1 me-3">
                        <img
                            src="/images/logo_gobernacion_blanco.png"
                            alt="Gobernación de Norte de Santander"
                            className="d-none d-sm-block"
                            style={{ height: '44px', width: 'auto', objectFit: 'contain' }}
                        />
                        <img
                            src="/images/escudo_gobernacion_blanco.png"
                            alt="Escudo Gobernación"
                            className="d-block d-sm-none"
                            style={{ height: '40px', width: '40px', objectFit: 'contain' }}
                        />
                        <div
                            className="ps-3 d-flex flex-column justify-content-center"
                            style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.22)' }}
                        >
                            <span className="fw-bold text-white lh-1" style={{ fontSize: '1.02rem', letterSpacing: '-0.01em' }}>
                                Sistema de Indicadores
                            </span>
                            <small className="text-white-50 mt-1 lh-1" style={{ fontSize: '0.73rem' }}>
                                Seguridad Alimentaria y Nutricional (DHA-SAN)
                            </small>
                        </div>
                    </Navbar.Brand>

                    <Navbar.Toggle aria-controls="public-navbar-nav" className="border-0 shadow-none" />

                    <Navbar.Collapse id="public-navbar-nav">
                        <Nav className="mx-auto my-2 my-lg-0 gap-1 align-items-lg-center">
                            <Nav.Link
                                as={NavLink}
                                to="/"
                                end
                                className="public-nav-link d-flex align-items-center gap-2"
                            >
                                <FaHome size={13} /> Inicio
                            </Nav.Link>

                            {DIMENSION_LINKS.map((item) => {
                                const IconComp = item.icon;
                                return (
                                    <Nav.Link
                                        key={item.label}
                                        as={NavLink}
                                        to={item.to}
                                        className="public-nav-link d-flex align-items-center gap-2"
                                    >
                                        <IconComp size={13} className="opacity-75" />
                                        <span>{item.label}</span>
                                    </Nav.Link>
                                );
                            })}
                        </Nav>

                        <div className="d-flex align-items-center mt-2 mt-lg-0">
                            {user ? (
                                <Button
                                    as={Link}
                                    to="/dashboard"
                                    variant="light"
                                    size="sm"
                                    className="fw-semibold px-3 py-2 rounded-pill d-flex align-items-center gap-2 shadow-sm text-dark"
                                >
                                    <FaTachometerAlt className="text-primary" /> Panel Interno
                                </Button>
                            ) : (
                                <Button
                                    as={Link}
                                    to="/login"
                                    variant="outline-light"
                                    size="sm"
                                    className="fw-semibold px-3 py-2 rounded-pill d-flex align-items-center gap-2"
                                >
                                    <FaSignInAlt /> Iniciar Sesión
                                </Button>
                            )}
                        </div>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    );
};

export default PublicNavbar;
