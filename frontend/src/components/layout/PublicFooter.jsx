import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import {
    FaFacebookF, FaInstagram, FaTwitter, FaYoutube,
    FaMapMarkerAlt, FaPhoneAlt, FaEnvelope, FaClock, FaExternalLinkAlt
} from 'react-icons/fa';

const PublicFooter = () => {
    return (
        <footer className="public-footer mt-auto">
            <Container className="py-4">
                <Row className="gy-4 align-items-start">
                    {/* COLUMNA 1: LOGO SIN FONDO + DESCRIPCIÓN + REDES */}
                    <Col xs={12} md={4} lg={4}>
                        <div className="mb-2">
                            <img
                                src="/images/logo_gobernacion_blanco.png"
                                alt="Gobernación de Norte de Santander"
                                style={{ height: '56px', width: 'auto', objectFit: 'contain' }}
                            />
                        </div>
                        <p className="small mb-3" style={{ color: '#94a3b8', lineHeight: 1.5, maxWidth: '340px' }}>
                            Sistema Departamental de Monitoreo, Seguimiento y Evaluación de Indicadores para la Garantía Progresiva del Derecho Humano a la Alimentación.
                        </p>
                        <div className="d-flex align-items-center gap-2">
                            <a
                                href="https://www.instagram.com/gobernorte"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-social-btn"
                                aria-label="Instagram Gobernación"
                                title="Instagram"
                            >
                                <FaInstagram size={15} />
                            </a>
                            <a
                                href="https://www.facebook.com/GobernaciondeNortedeSantander"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-social-btn"
                                aria-label="Facebook Gobernación"
                                title="Facebook"
                            >
                                <FaFacebookF size={14} />
                            </a>
                            <a
                                href="https://twitter.com/GoberNorte"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-social-btn"
                                aria-label="X / Twitter Gobernación"
                                title="X (Twitter)"
                            >
                                <FaTwitter size={14} />
                            </a>
                            <a
                                href="https://www.youtube.com/c/Gobernaci%C3%B3nNortedeSantander"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-social-btn"
                                aria-label="YouTube Gobernación"
                                title="YouTube"
                            >
                                <FaYoutube size={15} />
                            </a>
                        </div>
                    </Col>

                    {/* COLUMNA 2: SEDE Y LÍNEAS DE ATENCIÓN EN FORMATO COMPACTO */}
                    <Col xs={12} md={5} lg={5}>
                        <h6 className="text-white fw-bold text-uppercase mb-2" style={{ fontSize: '0.78rem', letterSpacing: '0.06em' }}>
                            Sede Principal y Canales de Atención
                        </h6>

                        <div className="small d-flex align-items-start gap-2 mb-2">
                            <FaMapMarkerAlt className="text-danger mt-1 flex-shrink-0" size={13} />
                            <span>
                                Avenida 5 esquina entre Calles 13 y 14, Palacio de Gobierno — Cúcuta, Norte de Santander (C.P. 540001).
                            </span>
                        </div>

                        <Row className="g-1 small mb-2">
                            <Col xs={6}>
                                <span className="text-white-50">Conmutador:</span>{' '}
                                <strong className="text-white">+57 (607) 5956200</strong>
                            </Col>
                            <Col xs={6}>
                                <span className="text-white-50">Línea gratuita:</span>{' '}
                                <strong className="text-white">018000 185783</strong>
                            </Col>
                            <Col xs={6}>
                                <span className="text-white-50">Línea PQRSD:</span>{' '}
                                <span className="text-light">+57 (607) 5915091</span>
                            </Col>
                            <Col xs={6}>
                                <span className="text-white-50">Anticorrupción:</span>{' '}
                                <span className="text-light">+57 (607) 5915060</span>
                            </Col>
                        </Row>

                        <div className="small d-flex flex-column gap-1 pt-1 border-top border-secondary border-opacity-25">
                            <div className="d-flex align-items-center gap-2 text-truncate">
                                <FaEnvelope className="text-warning flex-shrink-0" size={12} />
                                <a href="mailto:gobernacion@nortedesantander.gov.co" className="footer-link text-truncate">
                                    gobernacion@nortedesantander.gov.co
                                </a>
                            </div>
                            <div className="d-flex align-items-center gap-2 text-truncate">
                                <FaPhoneAlt className="text-info flex-shrink-0" size={11} />
                                <span className="text-white-50">Notificaciones judiciales:</span>
                                <a href="mailto:secjuridica@nortedesantander.gov.co" className="footer-link text-truncate">
                                    secjuridica@nortedesantander.gov.co
                                </a>
                            </div>
                        </div>
                    </Col>

                    {/* COLUMNA 3: HORARIOS Y ENLACES RÁPIDOS */}
                    <Col xs={12} md={3} lg={3}>
                        <h6 className="text-white fw-bold text-uppercase mb-2" style={{ fontSize: '0.78rem', letterSpacing: '0.06em' }}>
                            Horario y Accesos
                        </h6>

                        <div className="small mb-2 d-flex align-items-start gap-2">
                            <FaClock className="text-warning mt-1 flex-shrink-0" size={12} />
                            <div style={{ lineHeight: 1.4 }}>
                                <div className="text-white fw-medium">Lunes a Viernes</div>
                                <div className="text-white-50">7:30–11:30 a.m. y 2:00–5:30 p.m.</div>
                                <div className="text-white-50" style={{ fontSize: '0.74rem' }}>
                                    Correspondencia: hasta 11:00 a.m. / 5:00 p.m.
                                </div>
                            </div>
                        </div>

                        <div className="d-flex flex-wrap gap-2 pt-1 small">
                            <Link to="/indicadores/tipo/Disponibilidad" className="footer-link">Disponibilidad</Link>
                            <span className="text-secondary">•</span>
                            <Link to="/indicadores/tipo/Adecuación" className="footer-link">Adecuación</Link>
                            <span className="text-secondary">•</span>
                            <Link to="/indicadores/tipo/Accesibilidad" className="footer-link">Accesibilidad</Link>
                            <span className="text-secondary">•</span>
                            <Link to="/indicadores/tipo/Sostenibilidad" className="footer-link">Sostenibilidad</Link>
                        </div>

                        <div className="mt-2 small">
                            <a
                                href="https://www.nortedesantander.gov.co"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="footer-link d-inline-flex align-items-center gap-1 fw-medium text-white"
                            >
                                www.nortedesantander.gov.co <FaExternalLinkAlt size={10} />
                            </a>
                        </div>
                    </Col>
                </Row>
            </Container>

            <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.25)' }} className="py-2 border-top border-secondary border-opacity-25">
                <Container className="d-flex flex-wrap justify-content-between align-items-center small text-white-50 gap-2">
                    <span>&copy; {new Date().getFullYear()} Gobernación de Norte de Santander — Secretaría TIC. Todos los derechos reservados.</span>
                    <span>Plataforma DHA-SAN</span>
                </Container>
            </div>
        </footer>
    );
};

export default PublicFooter;
