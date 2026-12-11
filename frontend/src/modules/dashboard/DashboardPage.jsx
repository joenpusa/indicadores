import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Card, Row, Col, Alert, Spinner, Table, Button } from 'react-bootstrap';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Building2, Activity, BarChart3, Images, ArrowRight } from 'lucide-react';
import dashboardService from '@/services/dashboardService';

const COLORS = ['#0d3b66', '#15803d', '#d97706', '#0891b2', '#c8102e', '#7c3aed', '#ea580c', '#0d9488', '#4f46e5'];

const DashboardPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const isAdmin = user && (user.rol_id === 1 || user.role === 1);

    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                setLoading(true);
                const data = await dashboardService.getMetrics();
                setMetrics(data);
                setError(null);
            } catch (err) {
                console.error('Error fetching dashboard metrics:', err);
                setError('Error al cargar las métricas. Por favor intente nuevamente más tarde.');
            } finally {
                setLoading(false);
            }
        };

        fetchMetrics();
    }, []);

    return (
        <div className="dashboard-container fade-in-up">
            {/* Encabezado de bienvenida con accesos rápidos */}
            <Card className="border-0 shadow-sm rounded-4 mb-4 bg-gov-navy text-white overflow-hidden">
                <Card.Body className="p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <span className="badge bg-light text-dark mb-2 px-3 py-1 rounded-pill fw-semibold">
                            Panel de Control Institucional
                        </span>
                        <h3 className="fw-bold mb-1">
                            Bienvenido(a), {user?.nombre || 'Funcionario'}
                        </h3>
                        <p className="text-white-50 mb-0 small">
                            Gestione los indicadores departamentales, cargue plantillas estadísticas y actualice la información pública del observatorio DHA-SAN.
                        </p>
                    </div>

                    <div className="d-flex flex-wrap gap-2">
                        <Button
                            variant="light"
                            className="fw-semibold d-flex align-items-center gap-2 rounded-3 shadow-sm"
                            onClick={() => navigate('/dashboard/indicadores')}
                        >
                            <BarChart3 size={17} className="text-primary" />
                            <span>Ir a Indicadores</span>
                            <ArrowRight size={15} />
                        </Button>
                        {isAdmin && (
                            <Button
                                variant="warning"
                                className="fw-semibold d-flex align-items-center gap-2 rounded-3 shadow-sm text-dark"
                                onClick={() => navigate('/dashboard/settings/carrusel')}
                            >
                                <Images size={17} />
                                <span>Carrusel Inicial</span>
                            </Button>
                        )}
                    </div>
                </Card.Body>
            </Card>

            {loading && (
                <div className="d-flex justify-content-center my-5">
                    <Spinner animation="border" variant="primary" />
                </div>
            )}

            {error && <Alert variant="danger">{error}</Alert>}

            {!loading && !error && metrics && (
                <>
                    <Row className="g-4 mb-4">
                        <Col md={4}>
                            <Card className="h-100 shadow-sm border-0 rounded-4 border-start border-primary border-4 hover-lift">
                                <Card.Body className="d-flex align-items-center p-4">
                                    <div className="rounded-4 bg-primary bg-opacity-10 p-3 me-3">
                                        <Users size={30} className="text-primary" />
                                    </div>
                                    <div>
                                        <div className="text-muted small fw-semibold text-uppercase">Usuarios Registrados</div>
                                        <h2 className="mb-0 fw-bold text-dark">{metrics.totalUsuarios}</h2>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={4}>
                            <Card className="h-100 shadow-sm border-0 rounded-4 border-start border-success border-4 hover-lift">
                                <Card.Body className="d-flex align-items-center p-4">
                                    <div className="rounded-4 bg-success bg-opacity-10 p-3 me-3">
                                        <Building2 size={30} className="text-success" />
                                    </div>
                                    <div>
                                        <div className="text-muted small fw-semibold text-uppercase">Secretarías Activas</div>
                                        <h2 className="mb-0 fw-bold text-dark">{metrics.totalSecretariasActivas}</h2>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={4}>
                            <Card className="h-100 shadow-sm border-0 rounded-4 border-start border-warning border-4 hover-lift">
                                <Card.Body className="d-flex align-items-center p-4">
                                    <div className="rounded-4 bg-warning bg-opacity-10 p-3 me-3">
                                        <BarChart3 size={30} className="text-warning" />
                                    </div>
                                    <div>
                                        <div className="text-muted small fw-semibold text-uppercase">Total Indicadores</div>
                                        <h2 className="mb-0 fw-bold text-dark">{metrics.totalIndicadores}</h2>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>

                    <Row className="g-4">
                        <Col md={7}>
                            <Card className="shadow-sm border-0 rounded-4 h-100">
                                <Card.Header className="bg-white border-bottom pt-3 pb-3 px-4">
                                    <h5 className="mb-0 fw-bold d-flex align-items-center gap-2 text-dark">
                                        <Activity size={19} className="text-gov-primary" />
                                        Indicadores por Secretaría / Entidad
                                    </h5>
                                </Card.Header>
                                <Card.Body className="p-4">
                                    <div className="table-responsive" style={{ maxHeight: '380px', overflowY: 'auto' }}>
                                        <Table hover className="align-middle mb-0">
                                            <thead className="table-light sticky-top">
                                                <tr>
                                                    <th>Secretaría / Entidad</th>
                                                    <th className="text-center" style={{ width: '130px' }}>Indicadores</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {metrics.indicadoresPorSecretaria?.map((item, index) => (
                                                    <tr key={index}>
                                                        <td>
                                                            <div className="d-flex align-items-center">
                                                                <span
                                                                    className="d-inline-block rounded-circle me-3 flex-shrink-0"
                                                                    style={{
                                                                        width: '10px',
                                                                        height: '10px',
                                                                        backgroundColor: COLORS[index % COLORS.length]
                                                                    }}
                                                                />
                                                                <span className="fw-medium text-dark">{item.secretaria}</span>
                                                            </div>
                                                        </td>
                                                        <td className="text-center">
                                                            <span className="badge bg-light text-dark border px-3 py-1 fw-bold">
                                                                {item.total_indicadores}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {(!metrics.indicadoresPorSecretaria || metrics.indicadoresPorSecretaria.length === 0) && (
                                                    <tr>
                                                        <td colSpan="2" className="text-center text-muted py-4">
                                                            No hay datos disponibles
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </Table>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>

                        <Col md={5}>
                            <Card className="shadow-sm border-0 rounded-4 h-100">
                                <Card.Header className="bg-white border-bottom pt-3 pb-3 px-4">
                                    <h5 className="mb-0 fw-bold text-dark">
                                        Distribución Porcentual
                                    </h5>
                                </Card.Header>
                                <Card.Body className="d-flex flex-column justify-content-center p-4">
                                    <div style={{ height: '340px', width: '100%' }}>
                                        {metrics.indicadoresPorSecretaria && metrics.indicadoresPorSecretaria.length > 0 ? (
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={metrics.indicadoresPorSecretaria}
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={68}
                                                        outerRadius={118}
                                                        paddingAngle={3}
                                                        dataKey="total_indicadores"
                                                        nameKey="secretaria"
                                                    >
                                                        {metrics.indicadoresPorSecretaria.map((entry, index) => (
                                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        contentStyle={{
                                                            borderRadius: '10px',
                                                            border: 'none',
                                                            boxShadow: '0 8px 20px rgba(0,0,0,0.12)'
                                                        }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <div className="d-flex justify-content-center align-items-center h-100 text-muted">
                                                No hay datos visuales para mostrar.
                                            </div>
                                        )}
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </>
            )}
        </div>
    );
};

export default DashboardPage;
