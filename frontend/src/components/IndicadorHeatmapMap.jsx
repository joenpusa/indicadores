import React, { useEffect, useMemo, useState } from 'react';
import { Card, Badge, Button, Spinner } from 'react-bootstrap';
import { MapContainer, GeoJSON, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { FaFireAlt, FaCompressArrowsAlt } from 'react-icons/fa';
import norteSantanderGeoJSON from '@/data/norte_santander.json';

// Escala secuencial continua de densidad (más claro = menor densidad, más oscuro = mayor densidad)
const HEATMAP_STOPS = [
    [255, 240, 179], // #fff0b3 - Muy baja densidad
    [254, 196, 79],  // #fec44f - Baja
    [253, 141, 60],  // #fd8d3c - Media-baja
    [240, 59, 32],   // #f03b20 - Media-alta
    [189, 0, 38],    // #bd0026 - Alta
    [90, 0, 18]      // #5a0012 - Máxima densidad
];

const interpolateHexColor = (ratio) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    const scaled = clamped * (HEATMAP_STOPS.length - 1);
    const idx = Math.floor(scaled);
    const frac = scaled - idx;
    const c1 = HEATMAP_STOPS[idx];
    const c2 = HEATMAP_STOPS[Math.min(idx + 1, HEATMAP_STOPS.length - 1)];
    const r = Math.round(c1[0] + (c2[0] - c1[0]) * frac);
    const g = Math.round(c1[1] + (c2[1] - c1[1]) * frac);
    const b = Math.round(c1[2] + (c2[2] - c1[2]) * frac);
    return `rgb(${r}, ${g}, ${b})`;
};

const normalizeText = (str) =>
    String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

const formatVal = (num) => {
    if (num === null || num === undefined || isNaN(num)) return '0';
    return new Intl.NumberFormat('es-CO', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(Number(num));
};

const MapBoundsController = ({ bounds, resetTrigger }) => {
    const map = useMap();

    useEffect(() => {
        const timer = setTimeout(() => {
            map.invalidateSize();
            if (bounds && bounds.isValid()) {
                map.fitBounds(bounds, { padding: [12, 12], animate: true });
            }
        }, 60);
        return () => clearTimeout(timer);
    }, [bounds, resetTrigger, map]);

    return null;
};

const IndicadorHeatmapMap = ({
    mapData = [],
    selectedIndicador = null,
    appliedFilters = {},
    variablesList = [],
    loading = false,
    onMunicipioClick = null
}) => {
    const [hoveredMunId, setHoveredMunId] = useState(null);
    const [focusedFeatureBounds, setFocusedFeatureBounds] = useState(null);
    const [resetCounter, setResetCounter] = useState(0);

    // Determinar unidad activa según filtros
    const activeUnit = useMemo(() => {
        if (!appliedFilters?.agrupar_variables && appliedFilters?.id_variable) {
            const found = variablesList.find(v => String(v.id_variable) === String(appliedFilters.id_variable));
            if (found?.unidad) return found.unidad;
        }
        if (variablesList.length === 1 && variablesList[0]?.unidad) {
            return variablesList[0].unidad;
        }
        return selectedIndicador?.unidad_base || '';
    }, [appliedFilters, variablesList, selectedIndicador]);

    // Normalizar datos por código de municipio GeoJSON (incluyendo alias El Carmen 54245 <-> 54254 y respaldo por nombre)
    const { valuesByGeoId, minVal, maxVal, sumPositive, rankedList } = useMemo(() => {
        const byCode = new Map();
        const byName = new Map();

        if (Array.isArray(mapData)) {
            for (const row of mapData) {
                const num = Number(row.total);
                if (isNaN(num)) continue;
                const code = String(row.codigo_municipio || '').trim();
                if (code) {
                    byCode.set(code, num);
                    if (code === '54254') byCode.set('54245', num);
                    if (code === '54245') byCode.set('54254', num);
                }
                if (row.nombre_municipio) {
                    byName.set(normalizeText(row.nombre_municipio), num);
                }
            }
        } else if (mapData && typeof mapData === 'object') {
            for (const [k, v] of Object.entries(mapData)) {
                const num = Number(v);
                if (!isNaN(num)) {
                    byCode.set(String(k), num);
                    if (String(k) === '54254') byCode.set('54245', num);
                }
            }
        }

        const resolved = new Map();
        const entries = [];

        for (const feat of norteSantanderGeoJSON.features) {
            const gid = String(feat.properties.id);
            const gname = feat.properties.name;
            let val = undefined;

            if (byCode.has(gid)) {
                val = byCode.get(gid);
            } else {
                const normName = normalizeText(gname);
                if (byName.has(normName)) {
                    val = byName.get(normName);
                } else if (gid === '54001' && byName.has('cucuta')) {
                    val = byName.get('cucuta');
                }
            }

            if (val !== undefined) {
                resolved.set(gid, val);
                entries.push({ id: gid, name: gname, value: val });
            }
        }

        entries.sort((a, b) => b.value - a.value);
        entries.forEach((item, idx) => {
            item.rank = idx + 1;
        });

        const nums = entries.map(e => e.value);
        const min = nums.length > 0 ? Math.min(...nums) : 0;
        const max = nums.length > 0 ? Math.max(...nums) : 0;
        const sumPos = nums.reduce((acc, v) => (v > 0 ? acc + v : acc), 0);

        return {
            valuesByGeoId: resolved,
            minVal: min,
            maxVal: max,
            sumPositive: sumPos,
            rankedList: entries
        };
    }, [mapData]);

    const rankByGeoId = useMemo(() => {
        const m = new Map();
        rankedList.forEach(item => m.set(item.id, item.rank));
        return m;
    }, [rankedList]);

    // Conjunto de municipios filtrados (vacío = todos activos)
    const activeMunFilterSet = useMemo(() => {
        const list = appliedFilters?.id_municipio || [];
        if (!Array.isArray(list) || list.length === 0) return null;
        const s = new Set(list.map(String));
        if (s.has('54254')) s.add('54245');
        if (s.has('54245')) s.add('54254');
        return s;
    }, [appliedFilters]);

    // Bounds dinámicos según filtro de municipios o departamento completo
    const targetBounds = useMemo(() => {
        if (focusedFeatureBounds) return focusedFeatureBounds;
        if (activeMunFilterSet && !activeMunFilterSet.has('__none__')) {
            const matching = norteSantanderGeoJSON.features.filter(f =>
                activeMunFilterSet.has(String(f.properties.id))
            );
            if (matching.length > 0 && matching.length < 40) {
                return L.geoJSON({ type: 'FeatureCollection', features: matching }).getBounds();
            }
        }
        return L.geoJSON(norteSantanderGeoJSON).getBounds();
    }, [activeMunFilterSet, focusedFeatureBounds]);

    // Resetear zoom individual cuando cambian indicador o filtros globales
    useEffect(() => {
        setFocusedFeatureBounds(null);
    }, [selectedIndicador?.id_indicador, appliedFilters]);

    const getFeatureColor = (geoId) => {
        if (activeMunFilterSet && !activeMunFilterSet.has(geoId)) {
            return '#f1f5f9';
        }
        if (!valuesByGeoId.has(geoId)) {
            return '#e2e8f0';
        }
        const val = valuesByGeoId.get(geoId);
        if (maxVal === minVal) {
            return val > 0 ? interpolateHexColor(0.85) : interpolateHexColor(0.05);
        }
        const ratio = (val - minVal) / (maxVal - minVal);
        return interpolateHexColor(ratio);
    };

    const styleFeature = (feature) => {
        const gid = String(feature.properties.id);
        const isHovered = hoveredMunId === gid;
        const hasVal = valuesByGeoId.has(gid);
        const isFilteredOut = activeMunFilterSet && !activeMunFilterSet.has(gid);

        return {
            fillColor: getFeatureColor(gid),
            weight: isHovered ? 2.5 : (hasVal ? 1.2 : 0.8),
            opacity: 1,
            color: isHovered ? '#0f172a' : (hasVal ? '#ffffff' : '#cbd5e1'),
            dashArray: hasVal ? '' : '2',
            fillOpacity: isFilteredOut ? 0.3 : (hasVal ? 0.92 : 0.55)
        };
    };

    const onEachFeature = (feature, layer) => {
        const gid = String(feature.properties.id);
        const name = feature.properties.name;
        const hasVal = valuesByGeoId.has(gid);
        const val = valuesByGeoId.get(gid);
        const rank = rankByGeoId.get(gid);
        const sharePct = hasVal && val > 0 && sumPositive > 0
            ? ((val / sumPositive) * 100).toFixed(1)
            : null;

        const tooltipHtml = hasVal
            ? `<div style="min-width:145px;line-height:1.35">
                 <div style="font-weight:700;font-size:0.85rem;color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:3px;margin-bottom:4px">${name}</div>
                 <div style="font-size:0.82rem;color:#1e293b">Valor: <strong>${formatVal(val)}${activeUnit ? ' ' + activeUnit : ''}</strong></div>
                 ${sharePct && rankedList.length > 1 ? `<div style="font-size:0.75rem;color:#475569">Participación: <strong>${sharePct}%</strong></div>` : ''}
                 ${rankedList.length > 1 ? `<div style="font-size:0.73rem;color:#64748b">Densidad: <strong>#${rank} de ${rankedList.length}</strong></div>` : ''}
               </div>`
            : `<div style="line-height:1.3">
                 <div style="font-weight:700;font-size:0.84rem;color:#334155">${name}</div>
                 <div style="font-size:0.76rem;color:#64748b">Sin registros para el filtro actual</div>
               </div>`;

        layer.bindTooltip(tooltipHtml, {
            direction: 'top',
            sticky: true,
            opacity: 0.97
        });

        layer.on({
            mouseover: () => setHoveredMunId(gid),
            mouseout: () => setHoveredMunId(null),
            click: () => {
                const featBounds = L.geoJSON(feature).getBounds();
                setFocusedFeatureBounds(featBounds);
                if (onMunicipioClick) {
                    onMunicipioClick(gid, name);
                }
            }
        });
    };

    // Key determinístico para que React-Leaflet refresque colores y tooltips al cambiar datos o filtros
    const geoJsonLayerKey = useMemo(() => {
        const indId = selectedIndicador?.id_indicador || 'none';
        const sig = rankedList.map(r => `${r.id}:${r.value}`).join('|');
        const fSig = JSON.stringify(appliedFilters || {});
        return `heatmap-${indId}-${activeUnit}-${sig}-${fSig}`;
    }, [selectedIndicador, activeUnit, rankedList, appliedFilters]);

    if (!selectedIndicador) return null;

    return (
        <Card className="shadow-sm border-0 rounded-4 overflow-hidden mb-4 bg-white">
            <Card.Header className="bg-white py-3 px-3 border-bottom d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-2">
                    <FaFireAlt className="text-danger" />
                    <div>
                        <div className="fw-bold text-dark lh-1" style={{ fontSize: '0.92rem' }}>
                            Mapa de Calor Municipal
                        </div>
                        <small className="text-muted" style={{ fontSize: '0.73rem' }}>
                            Densidad según filtros aplicados
                        </small>
                    </div>
                </div>
                <Button
                    variant="outline-secondary"
                    size="sm"
                    className="py-1 px-2 d-flex align-items-center gap-1"
                    style={{ fontSize: '0.72rem' }}
                    title="Restablecer vista departamental"
                    onClick={() => {
                        setFocusedFeatureBounds(null);
                        setResetCounter(c => c + 1);
                    }}
                >
                    <FaCompressArrowsAlt size={11} /> Centrar
                </Button>
            </Card.Header>

            <div className="position-relative" style={{ height: '330px', background: '#f8fafc' }}>
                {loading && (
                    <div
                        className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center"
                        style={{ zIndex: 1000, background: 'rgba(248, 250, 252, 0.78)' }}
                    >
                        <Spinner animation="border" variant="danger" size="sm" />
                        <small className="text-muted mt-2">Actualizando densidad...</small>
                    </div>
                )}

                <MapContainer
                    bounds={targetBounds}
                    zoom={8}
                    style={{ height: '100%', width: '100%', background: '#f8fafc' }}
                    scrollWheelZoom={false}
                    zoomControl={true}
                    attributionControl={false}
                >
                    <GeoJSON
                        key={geoJsonLayerKey}
                        data={norteSantanderGeoJSON}
                        style={styleFeature}
                        onEachFeature={onEachFeature}
                    />
                    <MapBoundsController bounds={targetBounds} resetTrigger={resetCounter} />
                </MapContainer>
            </div>

            <Card.Body className="p-3 bg-white border-top">
                {/* Barra de gradiente de densidad */}
                <div className="mb-2">
                    <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: '0.73rem' }}>
                        <span className="text-muted fw-medium">Menor densidad</span>
                        <span className="text-dark fw-bold">Mayor densidad</span>
                    </div>
                    <div
                        className="rounded-pill w-100"
                        style={{
                            height: '10px',
                            background: 'linear-gradient(90deg, #fff0b3 0%, #fec44f 22%, #fd8d3c 45%, #f03b20 68%, #bd0026 85%, #5a0012 100%)',
                            border: '1px solid rgba(0,0,0,0.08)'
                        }}
                    />
                    {rankedList.length > 0 && (
                        <div className="d-flex justify-content-between text-muted mt-1 font-monospace" style={{ fontSize: '0.72rem' }}>
                            <span>{formatVal(minVal)}{activeUnit ? ` ${activeUnit}` : ''}</span>
                            <span>{formatVal(maxVal)}{activeUnit ? ` ${activeUnit}` : ''}</span>
                        </div>
                    )}
                </div>

                {/* Resumen de cobertura y municipios con mayor densidad */}
                <div className="d-flex justify-content-between align-items-center pt-2 border-top" style={{ fontSize: '0.75rem' }}>
                    <span className="text-muted d-flex align-items-center gap-1">
                        <span
                            className="d-inline-block rounded-1 border"
                            style={{ width: '10px', height: '10px', background: '#e2e8f0' }}
                        />
                        Sin datos ({40 - rankedList.length})
                    </span>
                    <Badge bg="danger" className="bg-opacity-10 text-danger border border-danger border-opacity-25 fw-semibold">
                        {rankedList.length} {rankedList.length === 1 ? 'municipio con datos' : 'municipios con datos'}
                    </Badge>
                </div>

                {rankedList.length > 1 && (
                    <div className="mt-2 pt-2 border-top">
                        <div className="text-muted fw-semibold mb-1" style={{ fontSize: '0.71rem' }}>
                            Mayor concentración actual:
                        </div>
                        <div className="d-flex flex-wrap gap-1">
                            {rankedList.slice(0, 3).map((item, idx) => (
                                <Badge
                                    key={item.id}
                                    bg="light"
                                    text="dark"
                                    className="border fw-normal px-2 py-1 text-truncate"
                                    style={{ fontSize: '0.71rem', maxWidth: '100%' }}
                                    title={`${item.name}: ${formatVal(item.value)} ${activeUnit}`}
                                >
                                    <strong>#{idx + 1} {item.name}:</strong> {formatVal(item.value)}
                                </Badge>
                            ))}
                        </div>
                    </div>
                )}

                {rankedList.length === 1 && rankedList[0].id === '54001' && (
                    <div className="mt-2 pt-2 border-top text-muted" style={{ fontSize: '0.72rem' }}>
                        Indicador consolidado a escala departamental (registrado en capital: <strong>{rankedList[0].name}</strong> — {formatVal(rankedList[0].value)} {activeUnit}).
                    </div>
                )}
            </Card.Body>
        </Card>
    );
};

export default IndicadorHeatmapMap;
