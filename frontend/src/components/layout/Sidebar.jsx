import React, { useState, useEffect } from 'react';
import { Nav } from 'react-bootstrap';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
    FaTachometerAlt, FaUsers, FaCog, FaSignOutAlt, FaChartLine,
    FaAngleDown, FaAngleRight, FaCity, FaBuilding, FaUser,
    FaUserShield, FaImages
} from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const isAdmin = user && (user.rol_id === 1 || user.role === 1);

    const [isConfigOpen, setIsConfigOpen] = useState(true);
    const [isUsersOpen, setIsUsersOpen] = useState(false);

    useEffect(() => {
        if (location.pathname.includes('/dashboard/settings')) {
            setIsConfigOpen(true);
        }
        if (location.pathname.includes('/dashboard/users') || location.pathname.includes('/dashboard/roles')) {
            setIsUsersOpen(true);
        }
    }, [location.pathname]);

    const handleExpand = () => {
        if (isCollapsed && setIsCollapsed) {
            setIsCollapsed(false);
        }
    };

    const toggleConfig = (e) => {
        e.stopPropagation();
        handleExpand();
        setIsConfigOpen(!isConfigOpen);
    };

    const toggleUsers = (e) => {
        e.stopPropagation();
        handleExpand();
        setIsUsersOpen(!isUsersOpen);
    };

    const sidebarWidth = isCollapsed ? '80px' : '272px';

    return (
        <div
            className="d-flex flex-column flex-shrink-0 p-3 text-white sidebar-container"
            style={{ width: sidebarWidth, height: '100vh', transition: 'width 0.28s ease' }}
        >
            {/* Marca institucional con escudo sin fondo */}
            <Link
                to="/dashboard"
                className={`d-flex align-items-center text-white text-decoration-none py-1 ${isCollapsed ? 'justify-content-center' : 'gap-2'}`}
            >
                <img
                    src="/images/escudo_gobernacion_blanco.png"
                    alt="Gobernación de Norte de Santander"
                    style={{ width: '40px', height: '40px', objectFit: 'contain', flexShrink: 0 }}
                />
                {!isCollapsed && (
                    <div className="overflow-hidden">
                        <div className="fw-bold lh-1 text-truncate" style={{ fontSize: '1rem' }}>
                            Indicadores SAN
                        </div>
                        <small className="text-white-50 d-block text-truncate mt-1" style={{ fontSize: '0.72rem' }}>
                            Gobernación N. de Santander
                        </small>
                    </div>
                )}
            </Link>

            <hr className="border-secondary border-opacity-50 my-3" />

            <Nav className="flex-column mb-auto overflow-auto">
                {!isCollapsed && <div className="sidebar-section-label">Gestión Principal</div>}

                <Nav.Item>
                    <NavLink
                        to="/dashboard"
                        className={`nav-link sidebar-link d-flex align-items-center ${isCollapsed ? 'justify-content-center p-2' : 'px-3 py-2'}`}
                        onClick={handleExpand}
                        title="Panel Principal"
                        end
                    >
                        <FaTachometerAlt className={`${isCollapsed ? 'fs-5' : 'me-2'}`} />
                        {!isCollapsed && <span>Panel Principal</span>}
                    </NavLink>
                </Nav.Item>

                <Nav.Item>
                    <NavLink
                        to="/dashboard/indicadores"
                        className={`nav-link sidebar-link d-flex align-items-center ${isCollapsed ? 'justify-content-center p-2' : 'px-3 py-2'}`}
                        onClick={handleExpand}
                        title="Indicadores"
                    >
                        <FaChartLine className={`${isCollapsed ? 'fs-5' : 'me-2'}`} />
                        {!isCollapsed && <span>Indicadores</span>}
                    </NavLink>
                </Nav.Item>

                {isAdmin && (
                    <>
                        {!isCollapsed && <div className="sidebar-section-label mt-2">Administración</div>}

                        {/* Acceso directo destacado al CRUD del Carrusel Inicial */}
                        <Nav.Item>
                            <NavLink
                                to="/dashboard/settings/carrusel"
                                className={`nav-link sidebar-link d-flex align-items-center ${isCollapsed ? 'justify-content-center p-2' : 'px-3 py-2'}`}
                                onClick={handleExpand}
                                title="Carrusel Inicial"
                            >
                                <FaImages className={`${isCollapsed ? 'fs-5' : 'me-2'}`} />
                                {!isCollapsed && <span>Carrusel Inicial</span>}
                            </NavLink>
                        </Nav.Item>

                        <Nav.Item>
                            <div
                                className={`nav-link sidebar-link d-flex align-items-center justify-content-between ${isCollapsed ? 'justify-content-center p-2' : 'px-3 py-2'}`}
                                onClick={toggleUsers}
                                style={{ cursor: 'pointer' }}
                                title="Usuarios y Roles"
                            >
                                <div className={`d-flex align-items-center ${isCollapsed ? 'justify-content-center' : ''}`}>
                                    <FaUsers className={`${isCollapsed ? 'fs-5' : 'me-2'}`} />
                                    {!isCollapsed && <span>Usuarios y Roles</span>}
                                </div>
                                {!isCollapsed && (isUsersOpen ? <FaAngleDown size={13} /> : <FaAngleRight size={13} />)}
                            </div>
                            {isUsersOpen && !isCollapsed && (
                                <div className="ms-3 ps-2 border-start border-secondary border-opacity-50 mt-1 mb-1">
                                    <NavLink to="/dashboard/users" className="nav-link sidebar-link py-1 px-2 d-flex align-items-center">
                                        <FaUser className="me-2" size={13} /> Usuarios
                                    </NavLink>
                                    <NavLink to="/dashboard/roles" className="nav-link sidebar-link py-1 px-2 d-flex align-items-center">
                                        <FaUserShield className="me-2" size={13} /> Roles
                                    </NavLink>
                                </div>
                            )}
                        </Nav.Item>

                        <Nav.Item>
                            <div
                                className={`nav-link sidebar-link d-flex align-items-center justify-content-between ${isCollapsed ? 'justify-content-center p-2' : 'px-3 py-2'}`}
                                onClick={toggleConfig}
                                style={{ cursor: 'pointer' }}
                                title="Configuración Territorial"
                            >
                                <div className={`d-flex align-items-center ${isCollapsed ? 'justify-content-center' : ''}`}>
                                    <FaCog className={`${isCollapsed ? 'fs-5' : 'me-2'}`} />
                                    {!isCollapsed && <span>Configuración</span>}
                                </div>
                                {!isCollapsed && (isConfigOpen ? <FaAngleDown size={13} /> : <FaAngleRight size={13} />)}
                            </div>
                            {isConfigOpen && !isCollapsed && (
                                <div className="ms-3 ps-2 border-start border-secondary border-opacity-50 mt-1 mb-1">
                                    <NavLink to="/dashboard/settings/secretarias" className="nav-link sidebar-link py-1 px-2 d-flex align-items-center">
                                        <FaBuilding className="me-2" size={13} /> Secretarías
                                    </NavLink>
                                    <NavLink to="/dashboard/settings/municipios" className="nav-link sidebar-link py-1 px-2 d-flex align-items-center">
                                        <FaCity className="me-2" size={13} /> Municipios
                                    </NavLink>
                                </div>
                            )}
                        </Nav.Item>
                    </>
                )}
            </Nav>

            <hr className="border-secondary border-opacity-50 my-3" />

            <div>
                <a
                    href="#logout"
                    className={`d-flex align-items-center text-decoration-none sidebar-link p-2 ${isCollapsed ? 'justify-content-center' : 'px-3'}`}
                    onClick={(e) => { e.preventDefault(); logout(); }}
                    title="Cerrar Sesión"
                >
                    <FaSignOutAlt className={`text-danger ${isCollapsed ? 'fs-5' : 'me-2'}`} />
                    {!isCollapsed && <span>Cerrar Sesión</span>}
                </a>
            </div>
        </div>
    );
};

export default Sidebar;
