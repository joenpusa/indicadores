import React, { useEffect, useMemo, useState } from 'react';
import {
    Card, Row, Col, Form, Button, Badge, Spinner, Table, Tabs, Tab, InputGroup
} from 'react-bootstrap';
import {
    MapContainer, GeoJSON, CircleMarker, Popup, Tooltip as LeafletTooltip,
    TileLayer, WMSTileLayer, useMap
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
    FaLayerGroup, FaMapMarkedAlt, FaSearch, FaRedo, FaCompressArrowsAlt,
    FaDownload, FaPlane, FaRoad, FaWater, FaSeedling, FaMapPin
} from 'react-icons/fa';
import norteSantanderGeoJSON from '@/data/norte_santander.json';

// Colores oficiales por categoría funcional RECIA (alineados con convenciones UPRA)
const RECIA_CATEGORY_COLORS = {
    'Servicios de apoyo al agro': '#dc2626',
    'Comercialización': '#ea580c',
    'Transformación': '#2563eb',
    'Producción': '#16a34a',
    'Servicios para la producción': '#0891b2',
    'Almacenamiento y alistamiento': '#ca8a04',
    'Servicios Logísticos': '#7c3aed'
};

const getCategoryColor = (cat) => RECIA_CATEGORY_COLORS[cat] || '#475569';

const formatNum = (val) =>
    new Intl.NumberFormat('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(val) || 0);

const ReciaMapViewport = ({ bounds, focusPoint, trigger }) => {
    const map = useMap();

    useEffect(() => {
        const timer = setTimeout(() => {
            map.invalidateSize();
            if (focusPoint) {
                map.setView([focusPoint.lat, focusPoint.lng], 13, { animate: true });
            } else if (bounds && bounds.isValid()) {
                map.fitBounds(bounds, { padding: [18, 18], animate: true });
            }
        }, 60);
        return () => clearTimeout(timer);
    }, [bounds, focusPoint, trigger, map]);

    return null;
};

const DisponibilidadReciaMap = () => {
    const [loadingLayers, setLoadingLayers] = useState(true);
    const [reciaGeo, setReciaGeo] = useState(null);
    const [viasGeo, setViasGeo] = useState(null);
    const [riosGeo, setRiosGeo] = useState(null);
    const [aerodromosGeo, setAerodromosGeo] = useState(null);
    const [aeropuertosGeo, setAeropuertosGeo] = useState(null);
    const [redFerreaGeo, setRedFerreaGeo] = useState(null);
    const [upraResumen, setUpraResumen] = useState(null);

    // Control de capas visibles
    const [visibleLayers, setVisibleLayers] = useState({
        municipiosDensidad: true,
        recia: true,
        rios: true,
        vias: true,
        aerodromos: true,
        aeropuertos: false,
        redFerrea: false,
        basemapOSM: false,
        wmsFronteraUpra: false
    });

    // Filtros sobre la información RECIA y red vial
    const [selectedCategories, setSelectedCategories] = useState([]); // vacío = todas
    const [selectedSubtipo, setSelectedSubtipo] = useState('');
    const [selectedMunicipio, setSelectedMunicipio] = useState('');
    const [selectedZona, setSelectedZona] = useState('');
    const [roadHierarchy, setRoadHierarchy] = useState('all'); // 'all' | '1-2' | '1-4'
    const [searchText, setSearchText] = useState('');

    // Control de foco en el mapa
    const [focusPoint, setFocusPoint] = useState(null);
    const [resetCounter, setResetCounter] = useState(0);
    const [activeTab, setActiveTab] = useState('directorio');

    useEffect(() => {
        let mounted = true;
        const loadAllGeoData = async () => {
            setLoadingLayers(true);
            try {
                const [reciaRes, viasRes, riosRes, aerodRes, aeropRes, ferreaRes, resumenRes] = await Promise.all([
                    fetch('/data/recia/infraestructura_recia.geojson').then(r => r.json()),
                    fetch('/data/recia/vias_norte_santander.geojson').then(r => r.json()),
                    fetch('/data/recia/rios_principales.geojson').then(r => r.json()),
                    fetch('/data/recia/aerodromos_nds.geojson').then(r => r.json()),
                    fetch('/data/recia/aeropuertos_nds.geojson').then(r => r.json()),
                    fetch('/data/recia/red_ferrea_region.geojson').then(r => r.json()),
                    fetch('/data/recia/upra_resumen.json').then(r => r.json())
                ]);

                if (!mounted) return;
                setReciaGeo(reciaRes);
                setViasGeo(viasRes);
                setRiosGeo(riosRes);
                setAerodromosGeo(aerodRes);
                setAeropuertosGeo(aeropRes);
                setRedFerreaGeo(ferreaRes);
                setUpraResumen(resumenRes);
            } catch (err) {
                console.error('Error cargando capas cartográficas RECIA:', err);
            } finally {
                if (mounted) setLoadingLayers(false);
            }
        };

        loadAllGeoData();
        return () => { mounted = false; };
    }, []);

    const toggleLayer = (key) => {
        setVisibleLayers(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleCategory = (cat) => {
        setSelectedSubtipo('');
        setSelectedCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    // Catálogos dinámicos desde los 86 nodos RECIA
    const { categoriesSummary, subtiposOptions, municipiosOptions } = useMemo(() => {
        const feats = reciaGeo?.features || [];
        const catCounts = new Map();
        const subSet = new Set();
        const munMap = new Map();

        for (const ft of feats) {
            const p = ft.properties || {};
            catCounts.set(p.categoria, (catCounts.get(p.categoria) || 0) + 1);
            if (selectedCategories.length === 0 || selectedCategories.includes(p.categoria)) {
                if (p.subtipo) subSet.add(p.subtipo);
            }
            if (p.codigo_mun && p.municipio) {
                munMap.set(p.codigo_mun, {
                    codigo: p.codigo_mun,
                    nombre: p.municipio,
                    total: (munMap.get(p.codigo_mun)?.total || 0) + 1
                });
            }
        }

        const catList = Array.from(catCounts.entries())
            .map(([nombre, total]) => ({ nombre, total, color: getCategoryColor(nombre) }))
            .sort((a, b) => b.total - a.total);

        const munList = Array.from(munMap.values()).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

        return {
            categoriesSummary: catList,
            subtiposOptions: Array.from(subSet).sort((a, b) => a.localeCompare(b, 'es')),
            municipiosOptions: munList
        };
    }, [reciaGeo, selectedCategories]);

    // Nodos RECIA filtrados
    const filteredReciaFeatures = useMemo(() => {
        const feats = reciaGeo?.features || [];
        const term = searchText.trim().toLowerCase();

        return feats.filter(ft => {
            const p = ft.properties || {};
            if (selectedCategories.length > 0 && !selectedCategories.includes(p.categoria)) return false;
            if (selectedSubtipo && p.subtipo !== selectedSubtipo) return false;
            if (selectedMunicipio && String(p.codigo_mun) !== String(selectedMunicipio)) return false;
            if (selectedZona && p.zona !== selectedZona) return false;
            if (term) {
                const haystack = `${p.nombre} ${p.categoria} ${p.subtipo} ${p.municipio} ${p.vereda}`.toLowerCase();
                if (!haystack.includes(term)) return false;
            }
            return true;
        });
    }, [reciaGeo, selectedCategories, selectedSubtipo, selectedMunicipio, selectedZona, searchText]);

    // Conteo de nodos RECIA filtrados por municipio para sombrear el mapa base
    const reciaCountByMun = useMemo(() => {
        const counts = new Map();
        for (const ft of filteredReciaFeatures) {
            const cod = String(ft.properties?.codigo_mun || '');
            if (cod) counts.set(cod, (counts.get(cod) || 0) + 1);
        }
        return counts;
    }, [filteredReciaFeatures]);

    const maxMunNodes = useMemo(() => {
        const vals = Array.from(reciaCountByMun.values());
        return vals.length > 0 ? Math.max(...vals) : 0;
    }, [reciaCountByMun]);

    // Red vial filtrada por jerarquía
    const filteredViasGeo = useMemo(() => {
        if (!viasGeo) return null;
        if (roadHierarchy === 'all') return viasGeo;
        const maxTipo = roadHierarchy === '1-2' ? 2 : 4;
        return {
            type: 'FeatureCollection',
            features: viasGeo.features.filter(f => (f.properties?.tipo_via || 5) <= maxTipo)
        };
    }, [viasGeo, roadHierarchy]);

    // Bounds activos (departamento completo o municipio seleccionado)
    const activeBounds = useMemo(() => {
        if (selectedMunicipio) {
            const feat = norteSantanderGeoJSON.features.find(
                f => String(f.properties.id) === String(selectedMunicipio)
            );
            if (feat) return L.geoJSON(feat).getBounds();
        }
        return L.geoJSON(norteSantanderGeoJSON).getBounds();
    }, [selectedMunicipio]);

    const handleResetFilters = () => {
        setSelectedCategories([]);
        setSelectedSubtipo('');
        setSelectedMunicipio('');
        setSelectedZona('');
        setSearchText('');
        setRoadHierarchy('all');
        setFocusPoint(null);
        setResetCounter(c => c + 1);
    };

    const handleExportReciaCSV = () => {
        if (filteredReciaFeatures.length === 0) return;
        const headers = ['ID RECIA', 'Nombre Infraestructura', 'Categoria Funcional', 'Subtipo', 'Codigo DANE', 'Municipio', 'Zona', 'Vereda', 'Validado', 'Longitud', 'Latitud'];
        const rows = filteredReciaFeatures.map(ft => {
            const p = ft.properties || {};
            const [lng, lat] = ft.geometry?.coordinates || ['', ''];
            return [
                p.id_recia || '',
                `"${String(p.nombre || '').replace(/"/g, '""')}"`,
                `"${String(p.categoria || '').replace(/"/g, '""')}"`,
                `"${String(p.subtipo || '').replace(/"/g, '""')}"`,
                p.codigo_mun || '',
                `"${String(p.municipio || '').replace(/"/g, '""')}"`,
                p.zona || '',
                `"${String(p.vereda || '').replace(/"/g, '""')}"`,
                p.validado || '',
                lng,
                lat
            ].join(',');
        });
        const blob = new Blob(['\uFEFF' + [headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'infraestructura_recia_norte_santander.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };

    // Estilo de polígonos municipales
    const styleMunicipio = (feature) => {
        const gid = String(feature.properties.id);
        const count = reciaCountByMun.get(gid) || 0;
        const isSelected = selectedMunicipio && String(selectedMunicipio) === gid;

        let fillColor = '#f8fafc';
        if (visibleLayers.municipiosDensidad && count > 0 && maxMunNodes > 0) {
            const ratio = count / maxMunNodes;
            if (ratio > 0.65) fillColor = '#bbf7d0';
            else if (ratio > 0.3) fillColor = '#dcfce7';
            else fillColor = '#f0fdf4';
        }

        return {
            fillColor: isSelected ? '#fef08a' : fillColor,
            weight: isSelected ? 2.5 : 1.1,
            opacity: 1,
            color: isSelected ? '#ca8a04' : '#94a3b8',
            fillOpacity: visibleLayers.basemapOSM ? 0.35 : 0.85
        };
    };

    const onEachMunicipio = (feature, layer) => {
        const gid = String(feature.properties.id);
        const name = feature.properties.name;
        const count = reciaCountByMun.get(gid) || 0;
        layer.bindTooltip(
            `<strong>${name}</strong><br/><span style="font-size:0.76rem">${count} nodo(s) RECIA visibles</span>`,
            { sticky: true, direction: 'top' }
        );
        layer.on({
            click: () => {
                setFocusPoint(null);
                setSelectedMunicipio(prev => (String(prev) === gid ? '' : gid));
            }
        });
    };

    // Estilo de vías según jerarquía IGAC (Tipo 1..5)
    const styleVia = (feature) => {
        const tv = feature.properties?.tipo_via || 5;
        if (tv === 1) return { color: '#dc2626', weight: 2.4, opacity: 0.85 };
        if (tv === 2) return { color: '#ea580c', weight: 2.0, opacity: 0.8 };
        if (tv === 3) return { color: '#d97706', weight: 1.5, opacity: 0.75 };
        if (tv === 4) return { color: '#ca8a04', weight: 1.1, opacity: 0.65, dashArray: '4 2' };
        return { color: '#94a3b8', weight: 0.8, opacity: 0.55, dashArray: '2 3' };
    };

    const onEachVia = (feature, layer) => {
        const p = feature.properties || {};
        const label = p.eje_vial || p.nombre || `Vía Tipo ${p.tipo_via}`;
        layer.bindTooltip(
            `<strong>${label}</strong><br/><span style="font-size:0.75rem">Jerarquía: Tipo ${p.tipo_via}${p.longitud_km ? ` • ${p.longitud_km} km` : ''}</span>`,
            { sticky: true }
        );
    };

    const onEachRio = (feature, layer) => {
        const p = feature.properties || {};
        layer.bindTooltip(
            `<strong>${p.nombre || 'Cuerpo de agua'}</strong>${p.area_ha ? `<br/><span style="font-size:0.75rem">Área aprox.: ${formatNum(p.area_ha)} Ha</span>` : ''}`,
            { sticky: true }
        );
    };

    const onEachFerrea = (feature, layer) => {
        const p = feature.properties || {};
        layer.bindTooltip(
            `<strong>Corredor Férreo: ${p.corredor}</strong><br/><span style="font-size:0.75rem">Tramo: ${p.tramo} (${p.estado || 'ANI'})</span>`,
            { sticky: true }
        );
    };

    const municipiosLayerKey = useMemo(() => {
        const countsSig = Array.from(reciaCountByMun.entries()).map(([k, v]) => `${k}:${v}`).join(',');
        return `mun-recia-${selectedMunicipio}-${visibleLayers.municipiosDensidad}-${visibleLayers.basemapOSM}-${countsSig}`;
    }, [reciaCountByMun, selectedMunicipio, visibleLayers.municipiosDensidad, visibleLayers.basemapOSM]);

    return (
        <Card className="shadow-sm border-0 rounded-4 bg-white mt-4 overflow-hidden">
            <Card.Header className="bg-white p-4 border-bottom">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                            <Badge bg="success" className="px-2 py-1">UPRA • RECIA • IGAC</Badge>
                            <span className="text-muted small">Cartografía Estratégica de Disponibilidad Agroalimentaria</span>
                        </div>
                        <h4 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                            <FaMapMarkedAlt className="text-success" />
                            Relaciones de Espacios Funcionales e Infraestructura Agropecuaria (RECIA)
                        </h4>
                        <p className="text-muted small mb-0">
                            Explore los nodos territoriales de producción, transformación, comercialización, acopio y conectividad vial/hídrica/aérea de Norte de Santander remitidos por la UPRA.
                        </p>
                    </div>

                    <div className="d-flex gap-2">
                        <Button
                            variant="outline-secondary"
                            size="sm"
                            className="d-flex align-items-center gap-1"
                            onClick={() => {
                                setFocusPoint(null);
                                setResetCounter(c => c + 1);
                            }}
                        >
                            <FaCompressArrowsAlt size={12} /> Centrar Mapa
                        </Button>
                        <Button
                            variant="outline-danger"
                            size="sm"
                            className="d-flex align-items-center gap-1"
                            onClick={handleResetFilters}
                        >
                            <FaRedo size={12} /> Restablecer Filtros
                        </Button>
                    </div>
                </div>
            </Card.Header>

            <Card.Body className="p-4">
                <Row className="g-4">
                    {/* PANEL IZQUIERDO: CONTROL DE CAPAS Y FILTROS RECIA */}
                    <Col xs={12} lg={4}>
                        {/* 1. CONTROL DE CAPAS SIG */}
                        <Card className="border bg-light rounded-3 mb-3">
                            <Card.Header className="bg-white py-2 px-3 border-bottom fw-bold small text-dark d-flex align-items-center justify-content-between">
                                <span className="d-flex align-items-center gap-2">
                                    <FaLayerGroup className="text-success" /> Capas Cartográficas (SIG)
                                </span>
                                <Badge bg="secondary" pill>6 Capas</Badge>
                            </Card.Header>
                            <Card.Body className="p-3 small">
                                <div className="d-flex flex-column gap-2">
                                    <Form.Check
                                        type="switch"
                                        id="layer-recia"
                                        checked={visibleLayers.recia}
                                        onChange={() => toggleLayer('recia')}
                                        label={
                                            <span className="d-flex justify-content-between align-items-center w-100">
                                                <span><strong>Infraestructura RECIA</strong> (Nodos)</span>
                                                <Badge bg="success" pill>{filteredReciaFeatures.length}</Badge>
                                            </span>
                                        }
                                    />
                                    <Form.Check
                                        type="switch"
                                        id="layer-mun-dens"
                                        checked={visibleLayers.municipiosDensidad}
                                        onChange={() => toggleLayer('municipiosDensidad')}
                                        label="Sombreado municipal por presencia RECIA"
                                    />
                                    <Form.Check
                                        type="switch"
                                        id="layer-vias"
                                        checked={visibleLayers.vias}
                                        onChange={() => toggleLayer('vias')}
                                        label={
                                            <span><FaRoad className="text-danger me-1" /> Red Vial Departamental (IGAC)</span>
                                        }
                                    />
                                    {visibleLayers.vias && (
                                        <div className="ps-4 mb-1">
                                            <Form.Select
                                                size="sm"
                                                value={roadHierarchy}
                                                onChange={(e) => setRoadHierarchy(e.target.value)}
                                                style={{ fontSize: '0.78rem' }}
                                            >
                                                <option value="all">Todas las vías (Tipo 1 a Tipo 5)</option>
                                                <option value="1-4">Principales y secundarias (Tipo 1 a 4)</option>
                                                <option value="1-2">Solo ejes viales primarios (Tipo 1 y 2)</option>
                                            </Form.Select>
                                        </div>
                                    )}
                                    <Form.Check
                                        type="switch"
                                        id="layer-rios"
                                        checked={visibleLayers.rios}
                                        onChange={() => toggleLayer('rios')}
                                        label={
                                            <span><FaWater className="text-info me-1" /> Ríos Principales y Cuerpos de Agua ({riosGeo?.features?.length || 28})</span>
                                        }
                                    />
                                    <Form.Check
                                        type="switch"
                                        id="layer-aerodromos"
                                        checked={visibleLayers.aerodromos}
                                        onChange={() => toggleLayer('aerodromos')}
                                        label={
                                            <span><FaPlane className="text-primary me-1" /> Aeródromos Aerocivil ({aerodromosGeo?.features?.length || 7})</span>
                                        }
                                    />
                                    <Form.Check
                                        type="switch"
                                        id="layer-aeropuertos"
                                        checked={visibleLayers.aeropuertos}
                                        onChange={() => toggleLayer('aeropuertos')}
                                        label={`Aeropuertos y Pistas IGAC (${aeropuertosGeo?.features?.length || 12})`}
                                    />
                                    <Form.Check
                                        type="switch"
                                        id="layer-ferrea"
                                        checked={visibleLayers.redFerrea}
                                        onChange={() => toggleLayer('redFerrea')}
                                        label="Red Férrea Regional (ANI)"
                                    />
                                    <hr className="my-1" />
                                    <Form.Check
                                        type="switch"
                                        id="layer-osm"
                                        checked={visibleLayers.basemapOSM}
                                        onChange={() => toggleLayer('basemapOSM')}
                                        label="Mapa Base Cartográfico (Calles / Relieve)"
                                    />
                                    <Form.Check
                                        type="switch"
                                        id="layer-wms-upra"
                                        checked={visibleLayers.wmsFronteraUpra}
                                        onChange={() => toggleLayer('wmsFronteraUpra')}
                                        label="Servicio WMS UPRA: Frontera Agrícola"
                                    />
                                </div>
                            </Card.Body>
                        </Card>

                        {/* 2. FILTROS DE INFRAESTRUCTURA RECIA */}
                        <Card className="border bg-light rounded-3">
                            <Card.Header className="bg-white py-2 px-3 border-bottom fw-bold small text-dark d-flex justify-content-between align-items-center">
                                <span>Filtros de Nodos Productivos RECIA</span>
                                {selectedCategories.length > 0 && (
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="p-0 small text-decoration-none"
                                        onClick={() => setSelectedCategories([])}
                                    >
                                        Todas
                                    </Button>
                                )}
                            </Card.Header>
                            <Card.Body className="p-3">
                                {/* Categorías funcionales con código de color */}
                                <Form.Label className="small fw-semibold text-secondary mb-2">
                                    Categoría Funcional (clic para filtrar):
                                </Form.Label>
                                <div className="d-flex flex-wrap gap-1 mb-3">
                                    {categoriesSummary.map(cat => {
                                        const isActive = selectedCategories.length === 0 || selectedCategories.includes(cat.nombre);
                                        return (
                                            <button
                                                key={cat.nombre}
                                                type="button"
                                                onClick={() => toggleCategory(cat.nombre)}
                                                className={`btn btn-sm d-flex align-items-center gap-1 px-2 py-1 rounded-2 border ${isActive ? 'bg-white text-dark fw-semibold shadow-sm' : 'bg-light text-muted opacity-50'}`}
                                                style={{
                                                    fontSize: '0.75rem',
                                                    borderLeft: `4px solid ${cat.color}`
                                                }}
                                            >
                                                <span
                                                    className="rounded-circle d-inline-block"
                                                    style={{ width: '8px', height: '8px', backgroundColor: cat.color }}
                                                />
                                                <span>{cat.nombre}</span>
                                                <Badge bg="light" text="dark" className="border ms-1">{cat.total}</Badge>
                                            </button>
                                        );
                                    })}
                                </div>

                                <Row className="g-2">
                                    <Col xs={12}>
                                        <InputGroup size="sm">
                                            <InputGroup.Text className="bg-white">
                                                <FaSearch size={11} className="text-muted" />
                                            </InputGroup.Text>
                                            <Form.Control
                                                type="text"
                                                placeholder="Buscar infraestructura, molino, acopio, vereda..."
                                                value={searchText}
                                                onChange={(e) => setSearchText(e.target.value)}
                                            />
                                        </InputGroup>
                                    </Col>

                                    <Col xs={12}>
                                        <Form.Select
                                            size="sm"
                                            value={selectedSubtipo}
                                            onChange={(e) => setSelectedSubtipo(e.target.value)}
                                        >
                                            <option value="">Todos los subtipos ({subtiposOptions.length})</option>
                                            {subtiposOptions.map(st => (
                                                <option key={st} value={st}>{st}</option>
                                            ))}
                                        </Form.Select>
                                    </Col>

                                    <Col xs={7}>
                                        <Form.Select
                                            size="sm"
                                            value={selectedMunicipio}
                                            onChange={(e) => {
                                                setFocusPoint(null);
                                                setSelectedMunicipio(e.target.value);
                                            }}
                                        >
                                            <option value="">Todos los municipios ({municipiosOptions.length} con RECIA)</option>
                                            {municipiosOptions.map(m => (
                                                <option key={m.codigo} value={m.codigo}>
                                                    {m.nombre} ({m.total})
                                                </option>
                                            ))}
                                        </Form.Select>
                                    </Col>

                                    <Col xs={5}>
                                        <Form.Select
                                            size="sm"
                                            value={selectedZona}
                                            onChange={(e) => setSelectedZona(e.target.value)}
                                        >
                                            <option value="">Zona: Todas</option>
                                            <option value="Rural">Zona Rural</option>
                                            <option value="Urbana">Zona Urbana</option>
                                        </Form.Select>
                                    </Col>
                                </Row>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* PANEL DERECHO: LIENZO LEAFLET MULTICAPA */}
                    <Col xs={12} lg={8}>
                        <Card className="border rounded-4 overflow-hidden shadow-sm h-100" style={{ minHeight: '560px' }}>
                            <div className="position-relative h-100" style={{ minHeight: '560px', background: '#f1f5f9' }}>
                                {loadingLayers ? (
                                    <div className="d-flex flex-column justify-content-center align-items-center h-100 py-5">
                                        <Spinner animation="border" variant="success" />
                                        <p className="text-muted small mt-2 mb-0">Cargando capas geográficas RECIA - Norte de Santander...</p>
                                    </div>
                                ) : (
                                    <MapContainer
                                        bounds={activeBounds}
                                        zoom={8}
                                        style={{ height: '560px', width: '100%', background: '#f8fafc' }}
                                        scrollWheelZoom={true}
                                    >
                                        {/* Mapa base opcional */}
                                        {visibleLayers.basemapOSM && (
                                            <TileLayer
                                                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                                                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                            />
                                        )}

                                        {/* Capa Base: Límites Municipales */}
                                        <GeoJSON
                                            key={municipiosLayerKey}
                                            data={norteSantanderGeoJSON}
                                            style={styleMunicipio}
                                            onEachFeature={onEachMunicipio}
                                        />

                                        {/* Servicio WMS Oficial UPRA - Frontera Agrícola Nacional */}
                                        {visibleLayers.wmsFronteraUpra && upraResumen?.frontera_agricola?.wms_url && (
                                            <WMSTileLayer
                                                url={upraResumen.frontera_agricola.wms_url}
                                                layers="0"
                                                format="image/png"
                                                transparent={true}
                                                opacity={0.55}
                                            />
                                        )}

                                        {/* Capa 06: Ríos Principales */}
                                        {visibleLayers.rios && riosGeo && (
                                            <GeoJSON
                                                key="layer-rios"
                                                data={riosGeo}
                                                style={() => ({
                                                    color: '#0284c7',
                                                    weight: 1.3,
                                                    fillColor: '#38bdf8',
                                                    fillOpacity: 0.55
                                                })}
                                                onEachFeature={onEachRio}
                                            />
                                        )}

                                        {/* Capa 03: Red Férrea Regional */}
                                        {visibleLayers.redFerrea && redFerreaGeo && (
                                            <GeoJSON
                                                key="layer-ferrea"
                                                data={redFerreaGeo}
                                                style={() => ({
                                                    color: '#334155',
                                                    weight: 2.6,
                                                    dashArray: '6 4',
                                                    opacity: 0.9
                                                })}
                                                onEachFeature={onEachFerrea}
                                            />
                                        )}

                                        {/* Capa 02: Red Vial Departamental */}
                                        {visibleLayers.vias && filteredViasGeo && (
                                            <GeoJSON
                                                key={`layer-vias-${roadHierarchy}`}
                                                data={filteredViasGeo}
                                                style={styleVia}
                                                onEachFeature={onEachVia}
                                            />
                                        )}

                                        {/* Capa 04: Aeropuertos / Pistas IGAC */}
                                        {visibleLayers.aeropuertos && aeropuertosGeo?.features?.map((ft, idx) => {
                                            const [lng, lat] = ft.geometry.coordinates;
                                            const p = ft.properties || {};
                                            return (
                                                <CircleMarker
                                                    key={`aerop-${idx}`}
                                                    center={[lat, lng]}
                                                    radius={5}
                                                    pathOptions={{
                                                        color: '#0f172a',
                                                        weight: 1.5,
                                                        fillColor: '#38bdf8',
                                                        fillOpacity: 0.9
                                                    }}
                                                >
                                                    <LeafletTooltip direction="top">
                                                        <strong>{p.nombre}</strong> ({p.municipio})
                                                    </LeafletTooltip>
                                                </CircleMarker>
                                            );
                                        })}

                                        {/* Capa 05: Aeródromos Aerocivil */}
                                        {visibleLayers.aerodromos && aerodromosGeo?.features?.map((ft, idx) => {
                                            const [lng, lat] = ft.geometry.coordinates;
                                            const p = ft.properties || {};
                                            return (
                                                <CircleMarker
                                                    key={`aerod-${p.id || idx}`}
                                                    center={[lat, lng]}
                                                    radius={6.5}
                                                    pathOptions={{
                                                        color: '#ffffff',
                                                        weight: 2,
                                                        fillColor: '#1e293b',
                                                        fillOpacity: 0.95
                                                    }}
                                                >
                                                    <LeafletTooltip direction="top">
                                                        <strong>✈ Aeródromo {p.nombre}</strong> ({p.indicador_oaci})
                                                    </LeafletTooltip>
                                                    <Popup>
                                                        <div style={{ minWidth: '190px' }}>
                                                            <div className="fw-bold text-dark mb-1">✈ {p.nombre}</div>
                                                            <div className="small text-muted mb-1">{p.seccion}</div>
                                                            <div className="small"><strong>Código OACI:</strong> {p.indicador_oaci}</div>
                                                            <div className="small"><strong>Municipio:</strong> {p.municipio}</div>
                                                            <div className="small"><strong>Operación:</strong> {p.alcance} ({p.regla_vuelo})</div>
                                                        </div>
                                                    </Popup>
                                                </CircleMarker>
                                            );
                                        })}

                                        {/* Capa 01: Nodos de Infraestructura Agropecuaria RECIA */}
                                        {visibleLayers.recia && filteredReciaFeatures.map((ft, idx) => {
                                            const [lng, lat] = ft.geometry.coordinates;
                                            const p = ft.properties || {};
                                            const color = getCategoryColor(p.categoria);
                                            return (
                                                <CircleMarker
                                                    key={`recia-${p.id_recia || idx}`}
                                                    center={[lat, lng]}
                                                    radius={7.5}
                                                    pathOptions={{
                                                        color: '#ffffff',
                                                        weight: 2,
                                                        fillColor: color,
                                                        fillOpacity: 0.95
                                                    }}
                                                >
                                                    <LeafletTooltip direction="top">
                                                        <div style={{ lineHeight: 1.3 }}>
                                                            <strong>{p.nombre}</strong><br />
                                                            <span style={{ fontSize: '0.76rem' }}>{p.categoria} • {p.municipio}</span>
                                                        </div>
                                                    </LeafletTooltip>
                                                    <Popup>
                                                        <div style={{ minWidth: '220px' }}>
                                                            <span
                                                                className="badge mb-1 text-white"
                                                                style={{ backgroundColor: color }}
                                                            >
                                                                {p.categoria}
                                                            </span>
                                                            <div className="fw-bold text-dark mb-1" style={{ fontSize: '0.95rem' }}>
                                                                {p.nombre}
                                                            </div>
                                                            <div className="small text-secondary mb-2">{p.subtipo}</div>
                                                            <div className="small border-top pt-1">
                                                                <div><strong>Municipio:</strong> {p.municipio} ({p.codigo_mun})</div>
                                                                <div><strong>Zona:</strong> {p.zona}{p.vereda ? ` — ${p.vereda}` : ''}</div>
                                                                <div><strong>Validado UPRA:</strong> {p.validado || 'Sí'}</div>
                                                                <div className="text-muted font-monospace mt-1" style={{ fontSize: '0.72rem' }}>
                                                                    {lat.toFixed(5)}, {lng.toFixed(5)}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </Popup>
                                                </CircleMarker>
                                            );
                                        })}

                                        <ReciaMapViewport
                                            bounds={activeBounds}
                                            focusPoint={focusPoint}
                                            trigger={resetCounter}
                                        />
                                    </MapContainer>
                                )}
                            </div>

                            {/* Leyenda inferior compacta */}
                            <div className="bg-light px-3 py-2 border-top d-flex flex-wrap align-items-center justify-content-between gap-2 small">
                                <div className="d-flex flex-wrap align-items-center gap-3">
                                    <span className="d-flex align-items-center gap-1">
                                        <span style={{ width: 16, height: 3, background: '#dc2626', display: 'inline-block' }} /> Vía Principal
                                    </span>
                                    <span className="d-flex align-items-center gap-1">
                                        <span style={{ width: 16, height: 2, background: '#d97706', display: 'inline-block' }} /> Vía Secundaria
                                    </span>
                                    <span className="d-flex align-items-center gap-1">
                                        <span style={{ width: 12, height: 12, background: '#38bdf8', border: '1px solid #0284c7', display: 'inline-block', borderRadius: 2 }} /> Ríos
                                    </span>
                                    <span className="d-flex align-items-center gap-1">
                                        <span style={{ width: 10, height: 10, background: '#1e293b', borderRadius: '50%', display: 'inline-block' }} /> Aeródromo
                                    </span>
                                </div>
                                <span className="text-muted">
                                    Mostrando <strong>{filteredReciaFeatures.length}</strong> de <strong>{reciaGeo?.features?.length || 86}</strong> infraestructuras RECIA en <strong>{reciaCountByMun.size}</strong> municipios
                                </span>
                            </div>
                        </Card>
                    </Col>
                </Row>

                {/* PANEL INFERIOR: DIRECTORIO INTERACTIVO RECIA + SÍNTESIS OFICIAL UPRA (FRONTERA AGRÍCOLA Y ALTERNATIVAS PRIORIZADAS) */}
                <div className="mt-4 pt-2">
                    <Tabs
                        activeKey={activeTab}
                        onSelect={(k) => setActiveTab(k || 'directorio')}
                        className="mb-3"
                    >
                        <Tab
                            eventKey="directorio"
                            title={`Directorio de Infraestructuras Filtradas (${filteredReciaFeatures.length})`}
                        >
                            <div className="d-flex justify-content-between align-items-center mb-2">
                                <small className="text-muted">
                                    Haga clic en <strong>Ubicar</strong> para acercar el mapa directamente al nodo productivo.
                                </small>
                                <Button
                                    variant="outline-success"
                                    size="sm"
                                    onClick={handleExportReciaCSV}
                                    disabled={filteredReciaFeatures.length === 0}
                                    className="d-flex align-items-center gap-1"
                                >
                                    <FaDownload size={12} /> Exportar CSV ({filteredReciaFeatures.length})
                                </Button>
                            </div>
                            <div className="table-responsive border rounded-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                <Table hover size="sm" className="mb-0 align-middle small">
                                    <thead className="table-light sticky-top">
                                        <tr>
                                            <th>Infraestructura</th>
                                            <th>Categoría Funcional</th>
                                            <th>Subtipo</th>
                                            <th>Municipio</th>
                                            <th>Zona / Vereda</th>
                                            <th className="text-center">Mapa</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredReciaFeatures.length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="text-center py-4 text-muted">
                                                    No hay infraestructuras que coincidan con los filtros seleccionados.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredReciaFeatures.map((ft, idx) => {
                                                const p = ft.properties || {};
                                                const [lng, lat] = ft.geometry.coordinates;
                                                const color = getCategoryColor(p.categoria);
                                                return (
                                                    <tr key={`row-recia-${p.id_recia || idx}`}>
                                                        <td className="fw-semibold text-dark">{p.nombre}</td>
                                                        <td>
                                                            <span
                                                                className="badge text-white fw-normal"
                                                                style={{ backgroundColor: color }}
                                                            >
                                                                {p.categoria}
                                                            </span>
                                                        </td>
                                                        <td className="text-secondary">{p.subtipo}</td>
                                                        <td>{p.municipio}</td>
                                                        <td className="text-muted">
                                                            {p.zona}{p.vereda ? ` • ${p.vereda}` : ''}
                                                        </td>
                                                        <td className="text-center">
                                                            <Button
                                                                variant="outline-primary"
                                                                size="sm"
                                                                className="py-0 px-2"
                                                                onClick={() => {
                                                                    setVisibleLayers(prev => ({ ...prev, recia: true }));
                                                                    setFocusPoint({ lat, lng });
                                                                }}
                                                            >
                                                                <FaMapPin size={11} /> Ubicar
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </Table>
                            </div>
                        </Tab>

                        {upraResumen && (
                            <Tab
                                eventKey="upra"
                                title="Frontera Agrícola y Alternativas Productivas (UPRA)"
                            >
                                <Row className="g-3">
                                    <Col xs={12} md={6}>
                                        <Card className="border h-100 bg-light rounded-3">
                                            <Card.Body className="p-3">
                                                <h6 className="fw-bold text-dark mb-2">
                                                    Frontera Agrícola Nacional en Norte de Santander (FAN 2025)
                                                </h6>
                                                <p className="small text-muted mb-2">
                                                    Área rural agropecuaria total de referencia: <strong>{formatNum(upraResumen.frontera_agricola.total_ha)} Ha</strong> (Escala 1:100.000 - MAGNA-SIRGAS Origen Nacional).
                                                </p>
                                                <Table bordered size="sm" className="bg-white small mb-3">
                                                    <thead className="table-light">
                                                        <tr>
                                                            <th>Tipología Frontera Agrícola</th>
                                                            <th className="text-end">Área (Ha)</th>
                                                            <th className="text-end">%</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {upraResumen.frontera_agricola.categorias.map(c => (
                                                            <tr key={c.tipo}>
                                                                <td>
                                                                    <span
                                                                        className="d-inline-block rounded-circle me-2"
                                                                        style={{ width: 9, height: 9, background: c.color }}
                                                                    />
                                                                    {c.tipo}
                                                                </td>
                                                                <td className="text-end font-monospace">{formatNum(c.area_ha)}</td>
                                                                <td className="text-end font-monospace">{formatNum(c.porcentaje)}%</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </Table>

                                                <h6 className="fw-bold text-dark mb-2 small">
                                                    Áreas de Restricción Agropecuaria Identificadas
                                                </h6>
                                                <Table bordered size="sm" className="bg-white small mb-0">
                                                    <thead className="table-light">
                                                        <tr>
                                                            <th>Categoría de Restricción</th>
                                                            <th className="text-end">Área (Ha)</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {upraResumen.restricciones_agropecuarias.map(r => (
                                                            <tr key={r.tipo}>
                                                                <td>{r.tipo}</td>
                                                                <td className="text-end font-monospace">{formatNum(r.area_ha)}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </Table>
                                            </Card.Body>
                                        </Card>
                                    </Col>

                                    <Col xs={12} md={6}>
                                        <Card className="border h-100 bg-light rounded-3">
                                            <Card.Body className="p-3">
                                                <h6 className="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                                                    <FaSeedling className="text-success" />
                                                    29 Alternativas Productivas Priorizadas — Norte de Santander
                                                </h6>
                                                <p className="small text-muted mb-3">
                                                    Cadenas estratégicas priorizadas conjuntamente por la UPRA y la Secretaría de Agricultura y Desarrollo Rural para el ordenamiento productivo y la seguridad alimentaria departamental:
                                                </p>
                                                <div className="d-flex flex-wrap gap-1">
                                                    {upraResumen.alternativas_productivas_priorizadas.map((alt, i) => (
                                                        <Badge
                                                            key={alt}
                                                            bg="white"
                                                            text="dark"
                                                            className="border px-2 py-1 fw-normal shadow-sm"
                                                            style={{ fontSize: '0.77rem' }}
                                                        >
                                                            <strong className="text-success me-1">{i + 1}.</strong> {alt}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            </Card.Body>
                                        </Card>
                                    </Col>
                                </Row>
                            </Tab>
                        )}
                    </Tabs>
                </div>
            </Card.Body>
        </Card>
    );
};

export default DisponibilidadReciaMap;
