import React, { useState, useMemo, useEffect } from 'react';
import { Card, Row, Col, Button, Form, FloatingLabel, Table, Badge, ButtonGroup } from 'react-bootstrap';
import { 
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
    Tooltip, Legend, ResponsiveContainer, Cell 
} from 'recharts';
import { FaDownload, FaFilter, FaTable, FaChartBar, FaChartLine, FaLayerGroup, FaFileExcel, FaInfoCircle, FaEye, FaEyeSlash, FaChevronDown, FaChevronUp } from 'react-icons/fa';

// Paleta amplia y diferenciada para soportar gráficos con muchas series simultáneas
const PALETTE = [
    '#2563eb', // Azul
    '#ea580c', // Naranja
    '#10b981', // Esmeralda
    '#8b5cf6', // Violeta
    '#06b6d4', // Cian
    '#ec4899', // Rosa
    '#d97706', // Ámbar oscuro
    '#475569', // Pizarra
    '#16a34a', // Verde
    '#dc2626', // Rojo
    '#0284c7', // Azul cielo
    '#7c3aed', // Púrpura
    '#0d9488', // Teal
    '#db2777', // Magenta
    '#65a30d', // Lima
    '#4f46e5', // Índigo
    '#c2410c', // Terracota
    '#0369a1', // Azul marino
    '#b45309', // Bronce
    '#9333ea', // Orquídea
    '#059669', // Jade
    '#e11d48', // Carmesí
    '#334155', // Carbón
    '#0891b2'  // Turquesa
];

// Formatea "Nombre (Unidad)" evitando duplicar "(%) (%)" si el nombre ya incluye la unidad
const formatVariableLabel = (nombre, unidad) => {
    const cleanName = String(nombre || '').trim();
    const cleanUnit = String(unidad || '').trim();
    if (!cleanUnit) return cleanName;
    const lowerName = cleanName.toLowerCase();
    const lowerUnit = cleanUnit.toLowerCase();
    if (
        lowerName.includes(`(${lowerUnit})`) ||
        lowerName.endsWith(` ${lowerUnit}`) ||
        lowerName === lowerUnit
    ) {
        return cleanName;
    }
    return `${cleanName} (${cleanUnit})`;
};

// Formateador de números (estilo Colombia / español con separador de miles '.' y decimal ',')
const formatNumber = (val) => {
    if (val === null || val === undefined || isNaN(val)) return '0';
    const num = Number(val);
    return new Intl.NumberFormat('es-CO', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(num);
};

// Tooltip compacto que se organiza en 2 columnas cuando hay muchas series
const CustomChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload || payload.length === 0) return null;

    const useTwoCols = payload.length > 8;
    return (
        <div
            className="bg-white border shadow-lg rounded-3 p-2"
            style={{
                maxWidth: useTwoCols ? '540px' : '320px',
                maxHeight: '320px',
                overflowY: 'auto',
                fontSize: '0.78rem',
                zIndex: 1050
            }}
        >
            <div className="fw-bold text-dark border-bottom pb-1 mb-2 px-1">
                {label}
            </div>
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: useTwoCols ? 'repeat(2, minmax(180px, 1fr))' : '1fr',
                    gap: '4px 12px'
                }}
            >
                {payload.map((entry, idx) => (
                    <div key={`${entry.name}-${idx}`} className="d-flex align-items-center justify-content-between gap-2 px-1">
                        <span className="d-flex align-items-center gap-1 text-truncate" style={{ maxWidth: '190px' }} title={entry.name}>
                            <span
                                className="rounded-circle d-inline-block flex-shrink-0"
                                style={{ width: '8px', height: '8px', backgroundColor: entry.color || '#2563eb' }}
                            />
                            <span className="text-secondary text-truncate">{entry.name}</span>
                        </span>
                        <strong className="text-dark font-monospace flex-shrink-0">
                            {formatNumber(entry.value)}
                        </strong>
                    </div>
                ))}
            </div>
        </div>
    );
};

const DashboardCharts = ({ dashboardData, charts: legacyChartsProp }) => {
    // Si viene por prop legacy desde LandingPage
    const chartsData = dashboardData || (legacyChartsProp ? { charts: legacyChartsProp } : null);
    if (!chartsData) return null;

    const isDetallada = chartsData.fuente_datos === 'detallada';

    // Si es fuente de datos detallada (microdatos)
    if (isDetallada) {
        return <InteractivePivotChart dashboardData={chartsData} />;
    }

    // Modo Excel-Agrupado con Series y Tabla
    if (chartsData.series && chartsData.series.length > 0 && chartsData.table) {
        return <ExcelDashboardView dashboardData={chartsData} />;
    }

    // Modo Legacy: Gráficos individuales por dimensión
    return <LegacyChartsView dashboardData={chartsData} />;
};

/**
 * =========================================================================
 * VISTA TIPO EXCEL: Gráfico Multi-Series + Tabla de Datos Integrada
 * =========================================================================
 */
const ExcelDashboardView = ({ dashboardData }) => {
    const { 
        series = [], 
        table = { columns: [], rows: [] }, 
        variables = [], 
        municipiosBreakdown = null,
        agrupado_municipios = true,
        modo_periodos = 'ninguno'
    } = dashboardData;

    // Estado para tipo de gráfico: 'grouped' (barras agrupadas) | 'stacked' (apiladas) | 'lines' (líneas)
    const [chartMode, setChartMode] = useState('grouped');
    
    // Estado para visibilidad de series (ocultar/mostrar variables)
    const [hiddenSeries, setHiddenSeries] = useState(new Set());
    const [expandLegend, setExpandLegend] = useState(false);

    // Estado para municipio activo si no está agrupado por municipios
    const [selectedMunIdx, setSelectedMunIdx] = useState(0);

    // Lista de variables numéricas a graficar
    const activeVariables = useMemo(() => {
        if (variables && variables.length > 0) {
            return variables.map(v => ({
                key: v.nombre,
                name: v.nombre,
                unidad: v.unidad || '',
                label: formatVariableLabel(v.nombre, v.unidad),
                tableLabel: `Suma de ${formatVariableLabel(v.nombre, v.unidad)}`
            }));
        }
        // Extraer de las filas de la tabla si no están en variables
        return (table.rows || []).map(r => ({
            key: r.nombre,
            name: r.nombre,
            unidad: r.unidad || '',
            label: formatVariableLabel(r.nombre, r.unidad),
            tableLabel: r.displayName || `Suma de ${formatVariableLabel(r.nombre, r.unidad)}`
        }));
    }, [variables, table]);

    // Resetear series ocultas e índice de municipio al cambiar los datos del indicador
    useEffect(() => {
        setHiddenSeries(new Set());
        setSelectedMunIdx(0);
        setExpandLegend(false);
    }, [variables, municipiosBreakdown?.length]);

    // Data activa para el gráfico y la tabla (considerando desagregación por municipio si aplica)
    const currentData = useMemo(() => {
        if (!agrupado_municipios && municipiosBreakdown && municipiosBreakdown.length > 0) {
            const mun = municipiosBreakdown[selectedMunIdx] || municipiosBreakdown[0];
            return {
                series: mun.series || [],
                table: mun.table || { columns: [], rows: [] },
                municipioNombre: mun.nombre
            };
        }
        return {
            series,
            table,
            municipioNombre: 'Consolidado Departamental'
        };
    }, [agrupado_municipios, municipiosBreakdown, selectedMunIdx, series, table]);

    // Toggle para ocultar/mostrar una serie
    const toggleSeries = (key) => {
        setHiddenSeries(prev => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const showAllSeries = () => setHiddenSeries(new Set());
    const hideAllSeries = () => setHiddenSeries(new Set(activeVariables.map(v => v.key)));
    const keepOnlyFirstSeries = () => {
        if (activeVariables.length <= 1) return;
        setHiddenSeries(new Set(activeVariables.slice(1).map(v => v.key)));
    };

    const visibleCount = activeVariables.filter(v => !hiddenSeries.has(v.key)).length;
    const hasManySeries = activeVariables.length > 6;
    const hasManyPeriods = currentData.series.length > 10;
    // Exportar tabla a archivo CSV compatible con Excel
    const handleDownloadCSV = () => {
        const columns = currentData.table.columns || [];
        const rows = currentData.table.rows || [];
        if (rows.length === 0) return;

        const headers = ['Variable', ...columns, 'Total Consolidado'];
        const csvRows = [
            headers.join(','),
            ...rows.map(r => {
                const rowVals = [
                    `"${(r.displayName || r.nombre).replace(/"/g, '""')}"`,
                    ...columns.map(col => r.values[col] !== undefined ? r.values[col] : 0),
                    r.total !== undefined ? r.total : 0
                ];
                return rowVals.join(',');
            })
        ];

        const csvContent = '\uFEFF' + csvRows.join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `datos_indicador_${new Date().toISOString().slice(0,10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="excel-dashboard-container">
            {/* Si está desglosado por municipio, mostramos selector de municipio */}
            {!agrupado_municipios && municipiosBreakdown && municipiosBreakdown.length > 1 && (
                <div className="mb-4 p-3 bg-light rounded-3 border">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                        <span className="small fw-bold text-secondary">
                            Mostrando datos individuales por municipio:
                        </span>
                        <Badge bg="info" className="px-2 py-1">
                            {municipiosBreakdown.length} Municipios disponibles
                        </Badge>
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                        {municipiosBreakdown.map((m, idx) => (
                            <Button
                                key={m.id_municipio || idx}
                                variant={selectedMunIdx === idx ? 'primary' : 'outline-secondary'}
                                size="sm"
                                className="px-3 py-1 text-truncate"
                                onClick={() => setSelectedMunIdx(idx)}
                                style={{ maxWidth: '160px' }}
                            >
                                {m.nombre}
                            </Button>
                        ))}
                    </div>
                </div>
            )}

            {/* BARRA SUPERIOR DE HERRAMIENTAS DEL GRÁFICO */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3 pb-2 border-bottom">
                <div className="d-flex align-items-center gap-2">
                    <ButtonGroup size="sm">
                        <Button 
                            variant={chartMode === 'grouped' ? 'primary' : 'outline-secondary'} 
                            onClick={() => setChartMode('grouped')}
                            title="Barras agrupadas (estilo Excel)"
                            className="d-flex align-items-center gap-1"
                        >
                            <FaChartBar size={13} /> Agrupado
                        </Button>
                        <Button 
                            variant={chartMode === 'stacked' ? 'primary' : 'outline-secondary'} 
                            onClick={() => setChartMode('stacked')}
                            title="Barras apiladas (acumulado)"
                            className="d-flex align-items-center gap-1"
                        >
                            <FaLayerGroup size={13} /> Apilado
                        </Button>
                        <Button 
                            variant={chartMode === 'lines' ? 'primary' : 'outline-secondary'} 
                            onClick={() => setChartMode('lines')}
                            title="Líneas de tendencia"
                            className="d-flex align-items-center gap-1"
                        >
                            <FaChartLine size={13} /> Tendencia
                        </Button>
                    </ButtonGroup>

                    <span className="text-muted small ms-2 border-start ps-2">
                        {modo_periodos === 'anio' ? 'Agrupado por Año' : modo_periodos === 'todos' ? 'Total Periodos' : 'Detallado'}
                    </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <Button 
                        variant="outline-success" 
                        size="sm" 
                        onClick={handleDownloadCSV}
                        className="d-flex align-items-center gap-1 shadow-sm"
                        title="Exportar tabla completa a Excel/CSV"
                    >
                        <FaFileExcel className="text-success" /> Descargar CSV
                    </Button>
                </div>
            </div>

            {/* LEYENDA INTERACTIVA DE SERIES / VARIABLES (FUERA DEL LIENZO DEL GRÁFICO PARA EVITAR SUPERPOSICIÓN) */}
            <div className="mb-3 p-2 p-md-3 bg-light rounded-3 border">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
                    <span className="small fw-semibold text-secondary">
                        Series ({visibleCount} de {activeVariables.length} visibles — clic para ocultar/mostrar):
                    </span>
                    <div className="d-flex flex-wrap align-items-center gap-2">
                        {activeVariables.length > 1 && (
                            <>
                                <Button
                                    variant="link"
                                    size="sm"
                                    className="p-0 small text-decoration-none"
                                    onClick={showAllSeries}
                                    disabled={hiddenSeries.size === 0}
                                >
                                    <FaEye size={11} className="me-1" /> Mostrar todas
                                </Button>
                                {activeVariables.length > 4 && (
                                    <>
                                        <span className="text-muted">|</span>
                                        <Button
                                            variant="link"
                                            size="sm"
                                            className="p-0 small text-decoration-none text-secondary"
                                            onClick={keepOnlyFirstSeries}
                                        >
                                            Solo 1ª
                                        </Button>
                                    </>
                                )}
                                <span className="text-muted">|</span>
                                <Button
                                    variant="link"
                                    size="sm"
                                    className="p-0 small text-decoration-none text-danger"
                                    onClick={hideAllSeries}
                                    disabled={visibleCount === 0}
                                >
                                    <FaEyeSlash size={11} className="me-1" /> Ocultar todas
                                </Button>
                            </>
                        )}
                        {hasManySeries && (
                            <Button
                                variant="outline-secondary"
                                size="sm"
                                className="py-0 px-2 bg-white"
                                style={{ fontSize: '0.74rem' }}
                                onClick={() => setExpandLegend(prev => !prev)}
                            >
                                {expandLegend ? (
                                    <><FaChevronUp size={10} className="me-1" /> Contraer</>
                                ) : (
                                    <><FaChevronDown size={10} className="me-1" /> Ver todas ({activeVariables.length})</>
                                )}
                            </Button>
                        )}
                    </div>
                </div>

                <div
                    className="d-flex flex-wrap gap-2"
                    style={hasManySeries && !expandLegend ? { maxHeight: '112px', overflowY: 'auto', paddingRight: '4px' } : undefined}
                >
                    {activeVariables.map((v, idx) => {
                        const color = PALETTE[idx % PALETTE.length];
                        const isHidden = hiddenSeries.has(v.key);
                        return (
                            <Badge
                                key={v.key}
                                bg={isHidden ? 'light' : 'white'}
                                text={isHidden ? 'muted' : 'dark'}
                                className={`border px-2 py-1 shadow-sm d-inline-flex align-items-center gap-2 ${isHidden ? 'opacity-50 text-decoration-line-through' : ''}`}
                                style={{
                                    cursor: 'pointer',
                                    borderColor: isHidden ? '#dee2e6' : color,
                                    borderLeftWidth: '4px',
                                    maxWidth: '280px',
                                    fontSize: '0.78rem',
                                    fontWeight: isHidden ? 400 : 500
                                }}
                                onClick={() => toggleSeries(v.key)}
                                title={`Clic para ${isHidden ? 'mostrar' : 'ocultar'}: ${v.label}`}
                            >
                                <span
                                    className="rounded-circle d-inline-block flex-shrink-0"
                                    style={{ width: '9px', height: '9px', backgroundColor: isHidden ? '#ccc' : color }}
                                />
                                <span className="text-truncate">{v.label}</span>
                            </Badge>
                        );
                    })}
                </div>
            </div>

            {/* CONTENEDOR DEL GRÁFICO */}
            <Card className="shadow-sm border-0 mb-4 bg-white rounded-3 overflow-hidden">
                <Card.Body className="p-3" style={{ height: '420px' }}>
                    {currentData.series.length === 0 ? (
                        <div className="text-center text-muted h-100 d-flex flex-column align-items-center justify-content-center">
                            <FaInfoCircle className="fs-2 mb-2 text-secondary opacity-50" />
                            <p className="mb-0">No se encontraron datos registrados para los filtros seleccionados.</p>
                        </div>
                    ) : visibleCount === 0 ? (
                        <div className="text-center text-muted h-100 d-flex flex-column align-items-center justify-content-center">
                            <FaEyeSlash className="fs-2 mb-2 text-secondary opacity-50" />
                            <p className="mb-2">Todas las series están ocultas.</p>
                            <Button variant="outline-primary" size="sm" onClick={showAllSeries}>
                                Mostrar todas las series
                            </Button>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            {chartMode === 'lines' ? (
                                <LineChart data={currentData.series} margin={{ top: 16, right: 24, left: 16, bottom: hasManyPeriods ? 35 : 16 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fill: '#4a5568', fontSize: 12, fontWeight: 500 }}
                                        tickLine={{ stroke: '#cbd5e1' }}
                                        angle={hasManyPeriods ? -35 : 0}
                                        textAnchor={hasManyPeriods ? 'end' : 'middle'}
                                        height={hasManyPeriods ? 60 : 30}
                                        interval={currentData.series.length > 18 ? 'preserveStartEnd' : 0}
                                    />
                                    <YAxis 
                                        tick={{ fill: '#4a5568', fontSize: 12 }}
                                        tickFormatter={val => val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}
                                    />
                                    <Tooltip content={<CustomChartTooltip />} />
                                    {activeVariables.map((v, idx) => {
                                        if (hiddenSeries.has(v.key)) return null;
                                        const color = PALETTE[idx % PALETTE.length];
                                        return (
                                            <Line
                                                key={v.key}
                                                id={`line-${idx}`}
                                                type="monotone"
                                                dataKey={(entry) => entry[v.key]}
                                                name={v.label}
                                                stroke={color}
                                                strokeWidth={2.5}
                                                dot={{ r: activeVariables.length > 10 ? 3.5 : 5, fill: color }}
                                                activeDot={{ r: 6.5 }}
                                            />
                                        );
                                    })}
                                </LineChart>
                            ) : (
                                <BarChart data={currentData.series} margin={{ top: 16, right: 24, left: 16, bottom: hasManyPeriods ? 35 : 16 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis 
                                        dataKey="name" 
                                        tick={{ fill: '#4a5568', fontSize: 12, fontWeight: 500 }}
                                        tickLine={{ stroke: '#cbd5e1' }}
                                        angle={hasManyPeriods ? -35 : 0}
                                        textAnchor={hasManyPeriods ? 'end' : 'middle'}
                                        height={hasManyPeriods ? 60 : 30}
                                        interval={currentData.series.length > 18 ? 'preserveStartEnd' : 0}
                                    />
                                    <YAxis 
                                        tick={{ fill: '#4a5568', fontSize: 12 }}
                                        tickFormatter={val => val >= 1000 ? `${(val/1000).toFixed(0)}k` : val}
                                    />
                                    <Tooltip content={<CustomChartTooltip />} />
                                    {activeVariables.map((v, idx) => {
                                        if (hiddenSeries.has(v.key)) return null;
                                        const color = PALETTE[idx % PALETTE.length];
                                        return (
                                            <Bar
                                                key={v.key}
                                                id={`bar-${idx}`}
                                                dataKey={(entry) => entry[v.key]}
                                                name={v.label}
                                                stackId={chartMode === 'stacked' ? 'a' : undefined}
                                                fill={color}
                                                radius={chartMode === 'stacked' ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                                            />
                                        );
                                    })}
                                </BarChart>
                            )}
                        </ResponsiveContainer>
                    )}
                </Card.Body>
            </Card>

            {/* =========================================================
                TABLA DE DATOS INTEGRADA (ESTILO EXACTO DE EXCEL)
               ========================================================= */}
            {currentData.table.rows && currentData.table.rows.length > 0 && (
                <Card className="shadow-sm border-0 bg-white rounded-3 overflow-hidden">
                    <Card.Header className="bg-light py-2 px-3 border-bottom d-flex justify-content-between align-items-center">
                        <span className="fw-semibold text-dark small d-flex align-items-center gap-2">
                            <FaTable className="text-primary" /> Tabla de Datos Agrupados
                        </span>
                        <span className="badge bg-secondary-subtle text-secondary fw-normal">
                            {currentData.table.columns.length} Periodos analizados
                        </span>
                    </Card.Header>

                    <div className="table-responsive">
                        <Table hover bordered size="sm" className="mb-0 text-nowrap align-middle" style={{ fontSize: '0.875rem' }}>
                            <thead className="table-light">
                                <tr>
                                    <th className="py-2 px-3 text-secondary" style={{ minWidth: '220px' }}>
                                        Variable
                                    </th>
                                    {currentData.table.columns.map(col => (
                                        <th key={col} className="text-center py-2 px-2 text-dark font-monospace fw-semibold" style={{ minWidth: '95px' }}>
                                            {col}
                                        </th>
                                    ))}
                                    <th className="text-end py-2 px-3 bg-secondary bg-opacity-10 text-dark fw-bold" style={{ minWidth: '120px' }}>
                                        Total
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentData.table.rows.map((row, idx) => {
                                    const color = PALETTE[idx % PALETTE.length];
                                    return (
                                        <tr key={row.id_variable || idx}>
                                            <td className="py-2 px-3 fw-medium text-dark">
                                                <div className="d-flex align-items-center gap-2">
                                                    <span 
                                                        className="rounded-circle d-inline-block flex-shrink-0" 
                                                        style={{ width: '9px', height: '9px', backgroundColor: color }} 
                                                    />
                                                    <span>{row.displayName || row.nombre}</span>
                                                </div>
                                            </td>
                                            {currentData.table.columns.map(col => {
                                                const val = row.values[col];
                                                return (
                                                    <td key={col} className="text-center py-2 px-2 font-monospace text-secondary">
                                                        {val !== undefined ? formatNumber(val) : '-'}
                                                    </td>
                                                );
                                            })}
                                            <td className="text-end py-2 px-3 font-monospace fw-bold text-dark bg-secondary bg-opacity-10">
                                                {formatNumber(row.total)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </Table>
                    </div>
                </Card>
            )}
        </div>
    );
};

/**
 * =========================================================================
 * VISTA LEGACY: Dimensiones Estándar (Compatible con LandingPage)
 * =========================================================================
 */
const LegacyChartsView = ({ dashboardData }) => {
    const charts = dashboardData.charts || [];
    if (charts.length === 0) {
        return <div className="text-center text-muted my-5">No hay gráficas disponibles.</div>;
    }

    const downloadCSV = (dimensionName, data) => {
        if (!data || data.length === 0) return;
        const headers = Object.keys(data[0]);
        const csvRows = [
            headers.join(','),
            ...data.map(row => headers.map(h => {
                let cell = row[h];
                if (typeof cell === 'string') {
                    cell = cell.replace(/"/g, '""');
                    if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
                }
                return cell;
            }).join(','))
        ].join('\n');
        const blob = new Blob(["\uFEFF" + csvRows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${dimensionName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_datos.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="mt-4">
            <h4 className="mb-4 text-dark fw-bold">Análisis por Dimensiones</h4>
            <Row xs={1} className="g-4">
                {charts.map((chart, idx) => (
                    <Col key={chart.dimensionId || idx}>
                        <Card className="h-100 shadow-sm border-0 rounded-3">
                            <Card.Header className="bg-white border-bottom-0 pt-3 d-flex justify-content-between align-items-center">
                                <h5 className="text-primary mb-0">{chart.dimensionName}</h5>
                                <Button variant="outline-secondary" size="sm" onClick={() => downloadCSV(chart.dimensionName, chart.data)}>
                                    <FaDownload className="me-2" /> Descargar Data
                                </Button>
                            </Card.Header>
                            <Card.Body style={{ height: '400px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chart.data} margin={{ top: 5, right: 30, left: 20, bottom: 25 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="name" />
                                        <YAxis tickFormatter={val => val >= 1000 ? `${(val/1000).toFixed(0)}k` : val} />
                                        <Tooltip 
                                            formatter={(val) => [formatNumber(val), 'Valor']}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} 
                                        />
                                        <Legend />
                                        <Bar dataKey="value" name="Valor" radius={[4, 4, 0, 0]}>
                                            {chart.data.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={PALETTE[index % PALETTE.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </div>
    );
};

/**
 * =========================================================================
 * VISTA MICRODATOS (Pivot Interactivo)
 * =========================================================================
 */
const InteractivePivotChart = ({ dashboardData }) => {
    const { flatData = [], variables = [] } = dashboardData;

    const textVars = variables.filter(v => v.tipo === 'texto').map(v => v.nombre);
    const numVars = variables.filter(v => v.tipo === 'numero').map(v => v.nombre);

    const xOptions = ['municipio', 'periodo', ...textVars];
    const groupOptions = ['none', 'municipio', 'periodo', ...textVars];
    const yOptions = ['count', ...numVars];

    const [xAxis, setXAxis] = useState('municipio');
    const [groupBy, setGroupBy] = useState('none');
    const [yAxis, setYAxis] = useState('count');
    const [chartType, setChartType] = useState('stacked');
    const [hiddenGroups, setHiddenGroups] = useState(new Set());

    const { chartData, groupKeys } = useMemo(() => {
        if (!flatData || flatData.length === 0) return { chartData: [], groupKeys: [] };

        const map = new Map();
        const keysSet = new Set();

        for (const row of flatData) {
            const xVal = row[xAxis] || 'Desconocido';
            
            if (!map.has(xVal)) {
                map.set(xVal, { name: xVal });
            }
            const agg = map.get(xVal);

            const yVal = yAxis === 'count' ? 1 : (Number(row[yAxis]) || 0);

            if (groupBy === 'none' || groupBy === xAxis) {
                agg['Total'] = (agg['Total'] || 0) + yVal;
                keysSet.add('Total');
            } else {
                const gVal = row[groupBy] || 'Desconocido';
                agg[gVal] = (agg[gVal] || 0) + yVal;
                keysSet.add(gVal);
            }
        }

        const result = Array.from(map.values()).map(item => {
            const total = Array.from(keysSet).reduce((sum, k) => sum + (item[k] || 0), 0);
            return { ...item, _rowTotal: total };
        }).sort((a, b) => b._rowTotal - a._rowTotal);

        return { chartData: result, groupKeys: Array.from(keysSet) };
    }, [flatData, xAxis, groupBy, yAxis]);

    useEffect(() => {
        setHiddenGroups(new Set());
    }, [xAxis, groupBy, yAxis, flatData]);

    const toggleGroupKey = (key) => {
        setHiddenGroups(prev => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const downloadCSV = () => {
        if (!chartData || chartData.length === 0) return;
        const headers = ['Nombre', ...groupKeys];
        const csvRows = [
            headers.join(','),
            ...chartData.map(row => headers.map(h => {
                let cell = row[h === 'Nombre' ? 'name' : h] ?? 0;
                if (typeof cell === 'string') {
                    cell = cell.replace(/"/g, '""');
                    if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
                }
                return cell;
            }).join(','))
        ].join('\n');
        const blob = new Blob(["\uFEFF" + csvRows], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `grafico_interactivo.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="mt-4">
            <h4 className="text-dark fw-bold mb-4">Graficador Interactivo (Microdatos)</h4>
            
            <Card className="shadow-sm border-0 mb-4 bg-light rounded-3">
                <Card.Body>
                    <Row className="g-3 align-items-center">
                        <Col md={3}>
                            <FloatingLabel label="Eje X (Filas)">
                                <Form.Select value={xAxis} onChange={e => setXAxis(e.target.value)}>
                                    {xOptions.map(opt => <option key={opt} value={opt}>{opt.toUpperCase()}</option>)}
                                </Form.Select>
                            </FloatingLabel>
                        </Col>
                        <Col md={3}>
                            <FloatingLabel label="Agrupar por (Color)">
                                <Form.Select value={groupBy} onChange={e => setGroupBy(e.target.value)}>
                                    <option value="none">Sin agrupar</option>
                                    {xOptions.map(opt => <option key={opt} value={opt}>{opt.toUpperCase()}</option>)}
                                </Form.Select>
                            </FloatingLabel>
                        </Col>
                        <Col md={3}>
                            <FloatingLabel label="Valor (Eje Y)">
                                <Form.Select value={yAxis} onChange={e => setYAxis(e.target.value)}>
                                    <option value="count">Conteo de Registros</option>
                                    {numVars.map(opt => <option key={opt} value={opt}>Suma de {opt.toUpperCase()}</option>)}
                                </Form.Select>
                            </FloatingLabel>
                        </Col>
                        <Col md={3}>
                            <FloatingLabel label="Tipo de Gráfico">
                                <Form.Select value={chartType} onChange={e => setChartType(e.target.value)}>
                                    <option value="stacked">Apilado (Stacked)</option>
                                    <option value="grouped">Agrupado (Grouped)</option>
                                </Form.Select>
                            </FloatingLabel>
                        </Col>
                    </Row>
                </Card.Body>
            </Card>

            <Card className="shadow-sm border-0 rounded-3">
                <Card.Header className="bg-white border-bottom-0 pt-3 d-flex justify-content-between align-items-center">
                    <h5 className="text-primary mb-0 d-flex align-items-center gap-2">
                        <FaFilter /> Resultados Cruzados
                    </h5>
                    <Button variant="outline-secondary" size="sm" onClick={downloadCSV}>
                        <FaDownload className="me-2" /> Descargar CSV
                    </Button>
                </Card.Header>
                {groupKeys.length > 1 && (
                    <div className="px-3 pt-2 pb-1">
                        <div className="d-flex flex-wrap gap-2 p-2 bg-light rounded-3 border" style={{ maxHeight: '110px', overflowY: 'auto' }}>
                            {groupKeys.map((key, idx) => {
                                const color = PALETTE[idx % PALETTE.length];
                                const isHidden = hiddenGroups.has(key);
                                return (
                                    <Badge
                                        key={key}
                                        bg={isHidden ? 'light' : 'white'}
                                        text={isHidden ? 'muted' : 'dark'}
                                        className={`border px-2 py-1 shadow-sm d-inline-flex align-items-center gap-2 ${isHidden ? 'opacity-50 text-decoration-line-through' : ''}`}
                                        style={{ cursor: 'pointer', borderColor: isHidden ? '#dee2e6' : color, borderLeftWidth: '4px', maxWidth: '240px', fontSize: '0.76rem' }}
                                        onClick={() => toggleGroupKey(key)}
                                        title={key}
                                    >
                                        <span className="rounded-circle d-inline-block flex-shrink-0" style={{ width: '8px', height: '8px', backgroundColor: isHidden ? '#ccc' : color }} />
                                        <span className="text-truncate">{key}</span>
                                    </Badge>
                                );
                            })}
                        </div>
                    </div>
                )}
                <Card.Body style={{ height: '480px' }}>
                    {chartData.length === 0 ? (
                        <div className="text-center text-muted h-100 d-flex align-items-center justify-content-center">
                            No hay datos para graficar con estos filtros.
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 16, right: 24, left: 16, bottom: 60 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" interval={chartData.length > 20 ? 'preserveStartEnd' : 0} height={80} />
                                <YAxis tickFormatter={val => val >= 1000 ? `${(val/1000).toFixed(0)}k` : val} />
                                <Tooltip content={<CustomChartTooltip />} />
                                {groupKeys.map((key, index) => {
                                    if (hiddenGroups.has(key)) return null;
                                    return (
                                        <Bar 
                                            key={key} 
                                            dataKey={key} 
                                            name={key} 
                                            stackId={chartType === 'stacked' ? 'a' : undefined} 
                                            fill={PALETTE[index % PALETTE.length]} 
                                            radius={chartType === 'stacked' ? [0,0,0,0] : [4, 4, 0, 0]}
                                        />
                                    );
                                })}
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </Card.Body>
            </Card>
        </div>
    );
};

export default DashboardCharts;
