import React, { useState, useEffect } from 'react';
import { Button, Card, Carousel, Col, Container, Row, Spinner, Badge } from 'react-bootstrap';
import {
    Wheat, ShieldCheck, Wallet, Sprout,
    MapPin, Landmark, BarChart3, Layers, ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PublicNavbar from '@/components/layout/PublicNavbar';
import PublicFooter from '@/components/layout/PublicFooter';
import dashboardService from '@/services/dashboardService';
import carruselService, { resolveCarouselImageUrl } from '@/services/carruselService';

const FALLBACK_SLIDES = [
    {
        id_carrusel: 'default-1',
        titulo: 'Análisis Estratégico de Datos',
        subtitulo: 'Monitoreo integral de indicadores para la Garantía Progresiva del Derecho Humano a la Alimentación en Norte de Santander.',
        imagen_url: '/images/carousel/analisis_datos.png',
        enlace_url: '/indicadores/tipo/Disponibilidad',
        texto_boton: 'Explorar Disponibilidad'
    },
    {
        id_carrusel: 'default-2',
        titulo: 'Gestión y Planificación Territorial',
        subtitulo: 'Información georreferenciada por municipio, infraestructura productiva y dinámicas socioeconómicas departamentales.',
        imagen_url: '/images/carousel/gestion_territorial.png',
        enlace_url: '/indicadores/tipo/Accesibilidad',
        texto_boton: 'Ver Accesibilidad'
    },
    {
        id_carrusel: 'default-3',
        titulo: 'Toma de Decisiones Basada en Evidencia',
        subtitulo: 'Articulación intersectorial de las secretarías departamentales para fortalecer la Seguridad Alimentaria y Nutricional.',
        imagen_url: '/images/carousel/toma_decisiones.png',
        enlace_url: '/indicadores/tipo/Sostenibilidad',
        texto_boton: 'Consultar Indicadores'
    }
];

const DIMENSION_CARDS = [
    {
        title: 'Disponibilidad',
        icon: Wheat,
        accent: '#0d6efd',
        bgSoft: 'rgba(13, 110, 253, 0.1)',
        desc: 'Oferta agropecuaria, producción local, frontera agrícola e infraestructura productiva y logística (RECIA).'
    },
    {
        title: 'Adecuación',
        icon: ShieldCheck,
        accent: '#198754',
        bgSoft: 'rgba(25, 135, 84, 0.1)',
        desc: 'Calidad nutricional, inocuidad alimentaria, salud pública y pertinencia cultural de los alimentos.'
    },
    {
        title: 'Accesibilidad',
        icon: Wallet,
        accent: '#d97706',
        bgSoft: 'rgba(217, 119, 6, 0.12)',
        desc: 'Capacidad económica de los hogares, comportamiento del PIB, empleo, precios (IPC), pobreza y escala FIES.'
    },
    {
        title: 'Sostenibilidad',
        icon: Sprout,
        accent: '#0891b2',
        bgSoft: 'rgba(8, 145, 178, 0.11)',
        desc: 'Sostenibilidad ambiental, resiliencia climática y continuidad del abastecimiento alimentario a largo plazo.'
    }
];

const LandingPage = () => {
    const navigate = useNavigate();
    const [publicMetrics, setPublicMetrics] = useState(null);
    const [slides, setSlides] = useState(FALLBACK_SLIDES);

    useEffect(() => {
        const fetchInitialContent = async () => {
            try {
                const [metricsRes, slidesRes] = await Promise.allSettled([
                    dashboardService.getPublicMetrics(),
                    carruselService.getPublicSlides()
                ]);

                if (metricsRes.status === 'fulfilled' && metricsRes.value) {
                    setPublicMetrics(metricsRes.value);
                }

                if (
                    slidesRes.status === 'fulfilled' &&
                    Array.isArray(slidesRes.value) &&
                    slidesRes.value.length > 0
                ) {
                    setSlides(slidesRes.value);
                }
            } catch (error) {
                console.error('Error cargando datos iniciales de portada:', error);
            }
        };

        fetchInitialContent();
    }, []);

    const handleSlideAction = (url) => {
        if (!url) return;
        if (url.startsWith('http://') || url.startsWith('https://')) {
            window.open(url, '_blank', 'noopener,noreferrer');
        } else {
            navigate(url);
        }
    };

    return (
        <div className="d-flex flex-column min-vh-100">
            <PublicNavbar />

            {/* CARRUSEL DINÁMICO ADMINISTRABLE */}
            <Carousel fade interval={6000} className="hero-carousel shadow-sm">
                {slides.map((slide) => {
                    const imgSrc = resolveCarouselImageUrl(slide.imagen_url);
                    return (
                        <Carousel.Item key={slide.id_carrusel}>
                            <div className="position-relative w-100 h-100 d-flex align-items-center">
                                <img
                                    src={imgSrc}
                                    alt={slide.titulo}
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        position: 'absolute',
                                        inset: 0
                                    }}
                                />
                                <div className="hero-slide-overlay" />

                                <Container className="position-relative text-white py-4" style={{ zIndex: 2 }}>
                                    <div style={{ maxWidth: '720px' }} className="fade-in-up">
                                        <Badge
                                            bg="light"
                                            text="dark"
                                            className="mb-3 px-3 py-2 rounded-pill fw-semibold shadow-sm d-inline-flex align-items-center gap-2"
                                        >
                                            <span
                                                className="rounded-circle d-inline-block"
                                                style={{ width: 8, height: 8, backgroundColor: '#c8102e' }}
                                            />
                                            Gobernación de Norte de Santander • Observatorio DHA-SAN
                                        </Badge>

                                        <h1 className="display-5 fw-bold mb-3" style={{ letterSpacing: '-0.02em' }}>
                                            {slide.titulo}
                                        </h1>

                                        {slide.subtitulo && (
                                            <p className="lead text-light opacity-90 mb-4" style={{ fontSize: '1.08rem' }}>
                                                {slide.subtitulo}
                                            </p>
                                        )}

                                        {slide.enlace_url && (
                                            <Button
                                                variant="warning"
                                                className="fw-semibold px-4 py-2 rounded-pill shadow d-inline-flex align-items-center gap-2 text-dark"
                                                onClick={() => handleSlideAction(slide.enlace_url)}
                                            >
                                                <span>{slide.texto_boton || 'Explorar Indicadores'}</span>
                                                <ArrowRight size={17} />
                                            </Button>
                                        )}
                                    </div>
                                </Container>
                            </div>
                        </Carousel.Item>
                    );
                })}
            </Carousel>

            {/* DIMENSIONES DE INDICADORES */}
            <Container className="py-5 my-2">
                <div className="text-center mb-5" style={{ maxWidth: '700px', margin: '0 auto' }}>
                    <span className="text-uppercase fw-bold small" style={{ color: '#c8102e', letterSpacing: '0.08em' }}>
                        Componentes Estratégicos
                    </span>
                    <h2 className="fw-bold text-dark mt-1 mb-2">
                        Dimensiones de Seguridad Alimentaria y Nutricional
                    </h2>
                    <p className="text-muted mb-0">
                        Seleccione una dimensión para consultar sus series históricas, filtros dinámicos, mapas de calor municipal y capas territoriales.
                    </p>
                </div>

                <Row xs={1} md={2} lg={4} className="g-4 justify-content-center">
                    {DIMENSION_CARDS.map((cat) => {
                        const IconComp = cat.icon;
                        return (
                            <Col key={cat.title}>
                                <Card
                                    className="h-100 border-0 shadow-sm rounded-4 bg-white hover-lift"
                                    onClick={() => navigate(`/indicadores/tipo/${encodeURIComponent(cat.title)}`)}
                                    style={{
                                        cursor: 'pointer',
                                        borderBottom: `4px solid ${cat.accent}`
                                    }}
                                >
                                    <Card.Body className="d-flex flex-column p-4">
                                        <div
                                            className="rounded-4 mb-3 d-inline-flex justify-content-center align-items-center"
                                            style={{
                                                width: '58px',
                                                height: '58px',
                                                backgroundColor: cat.bgSoft,
                                                color: cat.accent
                                            }}
                                        >
                                            <IconComp size={28} strokeWidth={2} />
                                        </div>

                                        <h5 className="fw-bold mb-2 text-dark">{cat.title}</h5>
                                        <p className="text-muted small mb-4 flex-grow-1" style={{ lineHeight: 1.55 }}>
                                            {cat.desc}
                                        </p>

                                        <div
                                            className="small fw-semibold d-flex align-items-center gap-1 mt-auto"
                                            style={{ color: cat.accent }}
                                        >
                                            <span>Consultar indicadores</span>
                                            <ArrowRight size={15} />
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        );
                    })}
                </Row>
            </Container>

            {/* PANORAMA ESTADÍSTICO DEL SISTEMA */}
            <section className="py-5 bg-white border-top border-bottom flex-grow-1">
                <Container>
                    <div className="d-flex flex-wrap justify-content-between align-items-end mb-4 gap-2">
                        <div>
                            <span className="text-uppercase fw-bold small text-gov-primary" style={{ letterSpacing: '0.08em' }}>
                                Cobertura Departamental
                            </span>
                            <h3 className="fw-bold text-dark mb-0 mt-1">
                                Alcance del Sistema de Información
                            </h3>
                        </div>
                        <small className="text-muted">
                            Datos consolidados por las secretarías e institutos descentralizados del departamento
                        </small>
                    </div>

                    <Row xs={1} sm={2} lg={4} className="g-4">
                        {[
                            {
                                title: 'Municipios Integrados',
                                subtitle: 'Cobertura territorial en Norte de Santander',
                                icon: MapPin,
                                value: publicMetrics?.totalMunicipios ?? '-',
                                accent: '#15803d',
                                bgSoft: 'rgba(21, 128, 61, 0.1)'
                            },
                            {
                                title: 'Entidades y Secretarías',
                                subtitle: 'Dependencias responsables de reporte',
                                icon: Landmark,
                                value: publicMetrics?.totalSecretarias ?? '-',
                                accent: '#0d3b66',
                                bgSoft: 'rgba(13, 59, 102, 0.1)'
                            },
                            {
                                title: 'Indicadores Activos',
                                subtitle: 'Series estadísticas disponibles al público',
                                icon: BarChart3,
                                value: publicMetrics?.totalIndicadores ?? '-',
                                accent: '#d97706',
                                bgSoft: 'rgba(217, 119, 6, 0.12)'
                            },
                            {
                                title: 'Variables Medibles',
                                subtitle: 'Desagregaciones y métricas registradas',
                                icon: Layers,
                                value: publicMetrics?.totalVariables ?? '-',
                                accent: '#c8102e',
                                bgSoft: 'rgba(200, 16, 46, 0.1)'
                            }
                        ].map((item) => {
                            const IconComp = item.icon;
                            return (
                                <Col key={item.title}>
                                    <Card className="h-100 border rounded-4 shadow-sm hover-lift bg-light bg-opacity-50">
                                        <Card.Body className="p-4 d-flex align-items-center gap-3">
                                            <div
                                                className="rounded-3 d-flex justify-content-center align-items-center flex-shrink-0"
                                                style={{
                                                    width: '54px',
                                                    height: '54px',
                                                    backgroundColor: item.bgSoft,
                                                    color: item.accent
                                                }}
                                            >
                                                <IconComp size={26} />
                                            </div>
                                            <div>
                                                <div className="fs-3 fw-bold text-dark lh-1 mb-1">
                                                    {publicMetrics ? (
                                                        item.value
                                                    ) : (
                                                        <Spinner animation="border" size="sm" variant="secondary" />
                                                    )}
                                                </div>
                                                <div className="fw-semibold text-dark small">{item.title}</div>
                                                <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                                                    {item.subtitle}
                                                </div>
                                            </div>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            );
                        })}
                    </Row>
                </Container>
            </section>

            <PublicFooter />
        </div>
    );
};

export default LandingPage;
