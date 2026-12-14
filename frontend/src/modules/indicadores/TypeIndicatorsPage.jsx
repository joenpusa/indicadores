import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    Button, Container, Row, Col, Card, Form, ListGroup, 
    Spinner, Badge, Alert, Dropdown, Collapse 
} from 'react-bootstrap';
import { 
    FaArrowLeft, FaFilter, FaRedo, FaChartBar, FaInfoCircle, 
    FaBuilding, FaCalendarAlt, FaCheck, FaTimes, FaSearch, 
    FaLayerGroup, FaThLarge, FaCogs, FaCheckSquare, FaSquare
} from 'react-icons/fa';
import PublicNavbar from '@/components/layout/PublicNavbar';
import PublicFooter from '@/components/layout/PublicFooter';
import DashboardCharts from '@/components/DashboardCharts';
import IndicadorHeatmapMap from '@/components/IndicadorHeatmapMap';
import DisponibilidadReciaMap from '@/components/DisponibilidadReciaMap';
import indicadoresService from '@/services/indicadoresService';
import municipiosService from '@/services/municipiosService';

const computeAvailableMunicipios = (dimValues, combinations, hasDimensions, fallbackList) => {
    if (!combinations) {
        return new Set(fallbackList.map(m => String(m.codigo_municipio)));
    }
    const activeDims = (dimValues || []).filter(v => v && v !== '__none__');
    const hasDimFilter = hasDimensions && activeDims.length > 0;
    const dimSet = hasDimFilter ? new Set(activeDims) : null;

    const munSet = new Set();
    for (const row of combinations) {
        const codMun = String(row[0]);
        const dimVal = row[2];
        if (!dimSet || (dimVal !== undefined && dimSet.has(String(dimVal)))) {
            munSet.add(codMun);
        }
    }
    return munSet;
};

const computeAvailableDimensions = (munCodes, combinations, fallbackList) => {
    if (!combinations) {
        return new Set(fallbackList.map(o => o.valor));
    }
    const cleanMuns = (munCodes || []).filter(c => c && c !== '__none__');
    const hasMunFilter = cleanMuns.length > 0;
    const munSet = hasMunFilter ? new Set(cleanMuns.map(String)) : null;

    const dimSet = new Set();
    for (const row of combinations) {
        const codMun = String(row[0]);
        const dimVal = row[2];
        if (dimVal === undefined || dimVal === null) continue;
        if (!munSet || munSet.has(codMun)) {
            dimSet.add(String(dimVal));
        }
    }
    return dimSet;
};

const TypeIndicatorsPage = () => {
    let { tipo } = useParams();
    const navigate = useNavigate();

    // Decodificar y formatear el tipo para mostrar y buscar
    const decodedTipo = decodeURIComponent(tipo || '');

    // Estados de datos
    const [loadingIndicadores, setLoadingIndicadores] = useState(true);
    const [indicadores, setIndicadores] = useState([]);
    const [selectedIndicador, setSelectedIndicador] = useState(null);

    // Listas base para filtros
    const [municipiosList, setMunicipiosList] = useState([]);
    const [periodosList, setPeriodosList] = useState([]);
    const [variablesList, setVariablesList] = useState([]);
    const [dimensionOptionsList, setDimensionOptionsList] = useState([]);
    const [filterMeta, setFilterMeta] = useState(null);

    // ========================================================
    // ESTADOS DE FILTRO (MULTI-SELECCIÓN Y AGRUPAMIENTO)
    // ========================================================
    // 1. Municipios: array de codigo_municipio. Vacío [] significa "Todos los municipios"
    const [selectedMunicipios, setSelectedMunicipios] = useState([]);
    // Opción "Agrupar por municipios": suma los valores agrupados por municipios
    const [agruparMunicipios, setAgruparMunicipios] = useState(true);

    // 2. Periodos: array de id_periodo. Vacío [] significa "Todos los periodos"
    const [selectedPeriodos, setSelectedPeriodos] = useState([]);
    // Opción "Agrupamiento de periodos": 'ninguno' | 'anio' | 'todos'
    const [agruparPeriodos, setAgruparPeriodos] = useState('ninguno');

    // 3. Variables:
    // Opción "Agrupar todas las variables": true muestra todas las numéricas juntas
    const [agruparVariables, setAgruparVariables] = useState(true);
    const [selectedVariable, setSelectedVariable] = useState(''); // cuando no está agrupando todas

    // 4. Dimensión / Desagregación (ej. Cultivo, Grupo de edad si existe) - MULTI-SELECCIÓN
    const [selectedDimensionValores, setSelectedDimensionValores] = useState([]);

    // Toggle para panel de Slicers estilo Excel (botones interactivos)
    const [showExcelSlicers, setShowExcelSlicers] = useState(false);

    // Búsqueda en menú desplegable y slicers
    const [munSearchTerm, setMunSearchTerm] = useState('');
    const [dimSearchTerm, setDimSearchTerm] = useState('');
    const [slicerDimSearchTerm, setSlicerDimSearchTerm] = useState('');

    // Estados de filtros aplicados actualmente en el gráfico
    const [appliedFilters, setAppliedFilters] = useState({
        id_municipio: [],
        agrupar_municipios: true,
        id_periodo: [],
        agrupar_periodos: 'ninguno',
        agrupar_variables: true,
        id_variable: '',
        dimension_valor: []
    });

    // Estados para datos del dashboard
    const [loadingData, setLoadingData] = useState(false);
    const [dashboardData, setDashboardData] = useState(null);

    // 1. Cargar lista de indicadores por tipo y municipios
    useEffect(() => {
        const fetchInitialData = async () => {
            setLoadingIndicadores(true);
            try {
                const [indRes, munRes] = await Promise.all([
                    indicadoresService.getAll({ active: 1, tipo_indicador: decodedTipo, limit: 100 }),
                    municipiosService.getAll({ limit: 100, active: true })
                ]);

                const indicadoresData = indRes?.data || (Array.isArray(indRes) ? indRes : []);
                setIndicadores(indicadoresData);

                const munData = munRes?.data || (Array.isArray(munRes) ? munRes : []);
                setMunicipiosList(munData);

                // Precargar automáticamente el primer indicador de la lista
                if (indicadoresData.length > 0) {
                    setSelectedIndicador(indicadoresData[0]);
                } else {
                    setSelectedIndicador(null);
                }
            } catch (error) {
                console.error('Error cargando indicadores o municipios:', error);
                setIndicadores([]);
            } finally {
                setLoadingIndicadores(false);
            }
        };

        if (decodedTipo) {
            fetchInitialData();
        }
    }, [decodedTipo]);

    // 2. Al cambiar el indicador seleccionado: resetear filtros y cargar periodos/variables/dashboard
    useEffect(() => {
        const loadIndicadorDetails = async () => {
            if (!selectedIndicador) {
                setPeriodosList([]);
                setVariablesList([]);
                setDimensionOptionsList([]);
                setDashboardData(null);
                return;
            }

            // Resetear estados de filtros al cambiar indicador
            setDimensionOptionsList([]);
            setFilterMeta(null);
            setSelectedMunicipios([]);
            setAgruparMunicipios(true);
            setSelectedPeriodos([]);
            setAgruparPeriodos('ninguno');
            setAgruparVariables(true);
            setSelectedVariable('');
            setSelectedDimensionValores([]);
            setMunSearchTerm('');
            setDimSearchTerm('');
            setSlicerDimSearchTerm('');

            const initialFilters = {
                id_municipio: [],
                agrupar_municipios: true,
                id_periodo: [],
                agrupar_periodos: 'ninguno',
                agrupar_variables: true,
                id_variable: '',
                dimension_valor: []
            };
            setAppliedFilters(initialFilters);

            try {
                const [perRes, varRes] = await Promise.all([
                    indicadoresService.getPeriodosByIndicador(selectedIndicador.id_indicador),
                    indicadoresService.getVariables(selectedIndicador.id_indicador)
                ]);

                const perList = Array.isArray(perRes) ? perRes : (perRes?.data || []);
                setPeriodosList(perList);

                const varsData = Array.isArray(varRes) ? varRes : (varRes?.data || []);
                // Filtrar solo variables numéricas
                setVariablesList(varsData.filter(v => v.tipo === 'numero'));

                // Cargar datos del dashboard por defecto junto con matriz de disponibilidad
                fetchDashboardData(selectedIndicador.id_indicador, initialFilters, { includeMeta: true });
            } catch (error) {
                console.error('Error cargando detalles del indicador:', error);
            }
        };

        loadIndicadorDetails();
    }, [selectedIndicador]);

    // Función principal para obtener datos de las gráficas
    const fetchDashboardData = async (idIndicador, filtersObj, { includeMeta = false } = {}) => {
        if (!idIndicador) return;
        setLoadingData(true);
        try {
            const cleanParams = {
                include_meta: includeMeta ? 'true' : 'false'
            };

            // Multi-municipio
            if (filtersObj.id_municipio && filtersObj.id_municipio.length > 0) {
                cleanParams.id_municipio = Array.isArray(filtersObj.id_municipio) 
                    ? filtersObj.id_municipio.join(',') 
                    : filtersObj.id_municipio;
            }
            cleanParams.agrupar_municipios = filtersObj.agrupar_municipios ? 'true' : 'false';

            // Multi-periodo
            if (filtersObj.id_periodo && filtersObj.id_periodo.length > 0) {
                cleanParams.id_periodo = Array.isArray(filtersObj.id_periodo) 
                    ? filtersObj.id_periodo.join(',') 
                    : filtersObj.id_periodo;
            }
            cleanParams.agrupar_periodos = filtersObj.agrupar_periodos || 'ninguno';

            // Variable y agrupación de variables
            cleanParams.agrupar_variables = filtersObj.agrupar_variables ? 'true' : 'false';
            if (!filtersObj.agrupar_variables && filtersObj.id_variable) {
                cleanParams.id_variable = filtersObj.id_variable;
            }

            // Dimensión opcional (multi-selección codificada en JSON para preservar comas internas)
            if (Array.isArray(filtersObj.dimension_valor) && filtersObj.dimension_valor.length > 0) {
                cleanParams.dimension_valores = JSON.stringify(filtersObj.dimension_valor);
            } else if (typeof filtersObj.dimension_valor === 'string' && filtersObj.dimension_valor) {
                cleanParams.dimension_valor = filtersObj.dimension_valor;
            }

            const res = await indicadoresService.getDashboardData(idIndicador, cleanParams);
            setDashboardData(res || { charts: [] });

            if (includeMeta) {
                setDimensionOptionsList(Array.isArray(res?.dimensionOptions) ? res.dimensionOptions : []);
                setFilterMeta(res?.filterMeta || null);
            } else {
                if (Array.isArray(res?.dimensionOptions) && res.dimensionOptions.length > 0) {
                    setDimensionOptionsList(prev => (prev.length === 0 ? res.dimensionOptions : prev));
                }
                if (res?.filterMeta) {
                    setFilterMeta(res.filterMeta);
                }
            }
        } catch (error) {
            console.error('Error al obtener datos del dashboard:', error);
            setDashboardData({ charts: [] });
        } finally {
            setLoadingData(false);
        }
    };

    // Manejar selección en el sidebar
    const handleSelectIndicador = (ind) => {
        if (selectedIndicador?.id_indicador !== ind.id_indicador) {
            setSelectedIndicador(ind);
        }
    };

    // Manejar botón de Aplicar Filtros
    const handleApplyFilters = (e) => {
        if (e) e.preventDefault();
        if (!selectedIndicador) return;

        const newFilters = {
            id_municipio: selectedMunicipios,
            agrupar_municipios: agruparMunicipios,
            id_periodo: selectedPeriodos,
            agrupar_periodos: agruparPeriodos,
            agrupar_variables: agruparVariables,
            id_variable: agruparVariables ? '' : selectedVariable,
            dimension_valor: selectedDimensionValores
        };

        setAppliedFilters(newFilters);
        fetchDashboardData(selectedIndicador.id_indicador, newFilters, { includeMeta: !filterMeta });
    };

    // Manejar botón de Limpiar Filtros
    const handleClearFilters = () => {
        if (!selectedIndicador) return;

        setSelectedMunicipios([]);
        setAgruparMunicipios(true);
        setSelectedPeriodos([]);
        setAgruparPeriodos('ninguno');
        setAgruparVariables(true);
        setSelectedVariable('');
        setSelectedDimensionValores([]);
        setMunSearchTerm('');
        setDimSearchTerm('');
        setSlicerDimSearchTerm('');

        const resetFilters = {
            id_municipio: [],
            agrupar_municipios: true,
            id_periodo: [],
            agrupar_periodos: 'ninguno',
            agrupar_variables: true,
            id_variable: '',
            dimension_valor: []
        };
        setAppliedFilters(resetFilters);
        fetchDashboardData(selectedIndicador.id_indicador, resetFilters, { includeMeta: !filterMeta });
    };

    // ========================================================
    // FILTRADO CRUZADO BIDIRECCIONAL (MUNICIPIO <-> DESAGREGACIÓN)
    // ========================================================
    const uniqueDimensionOptions = useMemo(() => {
        const seen = new Set();
        const result = [];
        for (const opt of dimensionOptionsList) {
            const val = String(opt?.valor ?? '').trim();
            if (!val || seen.has(val)) continue;
            seen.add(val);
            result.push({ ...opt, valor: val });
        }
        return result;
    }, [dimensionOptionsList]);

    const baseCombinations = useMemo(() => {
        if (!filterMeta || !Array.isArray(filterMeta.combinations)) return null;

        if (selectedPeriodos.includes('__none__')) return [];

        const hasPeriodFilter = selectedPeriodos.length > 0;
        const periodSet = hasPeriodFilter ? new Set(selectedPeriodos.map(String)) : null;

        const hasVarFilter = !agruparVariables && Boolean(selectedVariable) && Array.isArray(filterMeta.variableCombinations);
        let varMunPerSet = null;
        if (hasVarFilter) {
            varMunPerSet = new Set();
            const targetVarId = String(selectedVariable);
            for (const [codMun, idPer, idVar] of filterMeta.variableCombinations) {
                if (String(idVar) === targetVarId) {
                    varMunPerSet.add(`${codMun}::${idPer}`);
                }
            }
        }

        return filterMeta.combinations.filter(([codMun, idPer]) => {
            if (periodSet && !periodSet.has(String(idPer))) return false;
            if (varMunPerSet && !varMunPerSet.has(`${codMun}::${idPer}`)) return false;
            return true;
        });
    }, [filterMeta, selectedPeriodos, agruparVariables, selectedVariable]);

    // Municipios disponibles dado el filtro actual de Desagregación (y Periodo/Variable)
    const availableMunicipioCodes = useMemo(() => {
        return computeAvailableMunicipios(
            selectedDimensionValores,
            baseCombinations,
            Boolean(filterMeta?.hasDimensions),
            municipiosList
        );
    }, [selectedDimensionValores, baseCombinations, filterMeta, municipiosList]);

    // Desagregaciones disponibles dado el filtro actual de Municipio (y Periodo/Variable)
    const availableDimensionValues = useMemo(() => {
        return computeAvailableDimensions(
            selectedMunicipios,
            baseCombinations,
            uniqueDimensionOptions
        );
    }, [selectedMunicipios, baseCombinations, uniqueDimensionOptions]);

    // Depurar selecciones inválidas cuando cambia el contexto base (Periodo o Variable)
    useEffect(() => {
        if (!baseCombinations) return;

        const validMunsForBase = computeAvailableMunicipios(
            selectedDimensionValores,
            baseCombinations,
            Boolean(filterMeta?.hasDimensions),
            municipiosList
        );
        if (selectedMunicipios.length > 0 && !selectedMunicipios.includes('__none__')) {
            const prunedMuns = selectedMunicipios.filter(c => validMunsForBase.has(c));
            if (prunedMuns.length !== selectedMunicipios.length) {
                setSelectedMunicipios(prunedMuns);
            }
        }

        const validDimsForBase = computeAvailableDimensions(
            selectedMunicipios,
            baseCombinations,
            uniqueDimensionOptions
        );
        if (selectedDimensionValores.length > 0) {
            const prunedDims = selectedDimensionValores.filter(v => validDimsForBase.has(v));
            if (prunedDims.length !== selectedDimensionValores.length) {
                setSelectedDimensionValores(prunedDims);
            }
        }
    }, [baseCombinations]);

    const pruneDimsForMunicipios = (nextMuns, currentDims) => {
        if (!baseCombinations || currentDims.length === 0) return currentDims;
        const nextAvailDims = computeAvailableDimensions(nextMuns, baseCombinations, uniqueDimensionOptions);
        return currentDims.filter(d => nextAvailDims.has(d));
    };

    const pruneMunsForDimensions = (nextDims, currentMuns) => {
        if (currentMuns.includes('__none__')) {
            return nextDims.length > 0 ? [] : currentMuns;
        }
        if (!baseCombinations || currentMuns.length === 0) return currentMuns;
        const nextAvailMuns = computeAvailableMunicipios(
            nextDims,
            baseCombinations,
            Boolean(filterMeta?.hasDimensions),
            municipiosList
        );
        return currentMuns.filter(c => nextAvailMuns.has(c));
    };

    // ========================================================
    // HELPERS PARA MULTI-SELECCIÓN DE MUNICIPIOS Y DESAGREGACIÓN
    // ========================================================
    const toggleMunicipioSlicer = (codigo) => {
        const strCod = String(codigo);
        const isExplicit = selectedMunicipios.includes(strCod);
        if (!availableMunicipioCodes.has(strCod) && !isExplicit) return;

        let nextMuns;
        const cleanPrev = selectedMunicipios.filter(c => c !== '__none__');
        if (selectedMunicipios.includes('__none__') || cleanPrev.length === 0) {
            nextMuns = [strCod];
        } else if (cleanPrev.includes(strCod)) {
            nextMuns = cleanPrev.filter(c => c !== strCod);
        } else {
            nextMuns = [...cleanPrev, strCod];
        }

        setSelectedMunicipios(nextMuns);
        setSelectedDimensionValores(prevDims => pruneDimsForMunicipios(nextMuns, prevDims));
    };

    const toggleMunicipioDropdown = (codigo) => {
        const strCod = String(codigo);
        const isExplicit = selectedMunicipios.includes(strCod);
        if (!availableMunicipioCodes.has(strCod) && !isExplicit) return;

        let nextMuns;
        if (selectedMunicipios.includes('__none__')) {
            nextMuns = [strCod];
        } else if (selectedMunicipios.length === 0) {
            const remaining = Array.from(availableMunicipioCodes).filter(c => c !== strCod);
            nextMuns = remaining.length > 0 ? remaining : ['__none__'];
        } else if (selectedMunicipios.includes(strCod)) {
            const remaining = selectedMunicipios.filter(c => c !== strCod);
            nextMuns = remaining.length > 0 ? remaining : ['__none__'];
        } else {
            nextMuns = [...selectedMunicipios, strCod];
        }

        setSelectedMunicipios(nextMuns);
        setSelectedDimensionValores(prevDims => pruneDimsForMunicipios(nextMuns, prevDims));
    };

    const toggleDimension = (valor) => {
        const strVal = String(valor);
        const isSelected = selectedDimensionValores.includes(strVal);
        if (!availableDimensionValues.has(strVal) && !isSelected) return;

        const nextDims = isSelected
            ? selectedDimensionValores.filter(v => v !== strVal)
            : [...selectedDimensionValores, strVal];

        setSelectedDimensionValores(nextDims);
        setSelectedMunicipios(prevMuns => pruneMunsForDimensions(nextDims, prevMuns));
    };

    const selectAllMunicipios = () => {
        setSelectedMunicipios([]); // Vacío significa todos los disponibles
    };

    const deselectAllMunicipios = () => {
        setSelectedMunicipios(['__none__']); // Fuerza ninguno
    };

    const selectAllDimensions = () => {
        setSelectedDimensionValores([]);
    };

    const splitMunicipiosByAvailability = (list) => {
        const available = [];
        const unavailable = [];
        for (const m of list) {
            const strCod = String(m.codigo_municipio);
            if (availableMunicipioCodes.has(strCod) || selectedMunicipios.includes(strCod)) {
                available.push(m);
            } else {
                unavailable.push(m);
            }
        }
        return { available, unavailable };
    };

    const slicerMunicipiosGrouped = useMemo(
        () => splitMunicipiosByAvailability(municipiosList),
        [municipiosList, availableMunicipioCodes, selectedMunicipios]
    );

    const dropdownMunicipiosGrouped = useMemo(() => {
        const term = munSearchTerm.trim().toLowerCase();
        const filtered = term
            ? municipiosList.filter(m =>
                m.nombre.toLowerCase().includes(term) || String(m.codigo_municipio).includes(term)
            )
            : municipiosList;
        return splitMunicipiosByAvailability(filtered);
    }, [municipiosList, munSearchTerm, availableMunicipioCodes, selectedMunicipios]);

    const splitDimensionsByAvailability = (list) => {
        const available = [];
        const unavailable = [];
        for (const opt of list) {
            if (availableDimensionValues.has(opt.valor) || selectedDimensionValores.includes(opt.valor)) {
                available.push(opt);
            } else {
                unavailable.push(opt);
            }
        }
        return { available, unavailable };
    };

    const slicerDimensionsGrouped = useMemo(() => {
        const term = slicerDimSearchTerm.trim().toLowerCase();
        const filtered = term
            ? uniqueDimensionOptions.filter(opt => opt.valor.toLowerCase().includes(term))
            : uniqueDimensionOptions;
        return splitDimensionsByAvailability(filtered);
    }, [uniqueDimensionOptions, slicerDimSearchTerm, availableDimensionValues, selectedDimensionValores]);

    const dropdownDimensionsGrouped = useMemo(() => {
        const term = dimSearchTerm.trim().toLowerCase();
        const filtered = term
            ? uniqueDimensionOptions.filter(opt => opt.valor.toLowerCase().includes(term))
            : uniqueDimensionOptions;
        return splitDimensionsByAvailability(filtered);
    }, [uniqueDimensionOptions, dimSearchTerm, availableDimensionValues, selectedDimensionValores]);

    // ========================================================
    // HELPERS PARA MULTI-SELECCIÓN DE PERIODOS
    // ========================================================
    const formatPeriodo = (per) => {
        if (!per) return '';
        if (per.nombre) return per.nombre;
        if (!per.numero) return String(per.anio);

        const { tipo, anio, numero } = per;
        if (tipo === 'semestral') {
            const sem = numero === 1 ? 'A' : (numero === 2 ? 'B' : numero);
            return `${anio}${sem} (${anio} - Semestre ${numero})`;
        }
        if (tipo === 'trimestral') return `${anio} - Trimestre ${numero}`;
        if (tipo === 'mensual') {
            const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
            return `${anio} - ${meses[numero - 1] || 'Mes ' + numero}`;
        }
        if (tipo === 'salud') return `${anio} - Salud ${String(numero).padStart(2, '0')}`;
        return `${anio} - ${numero}`;
    };

    const togglePeriodo = (id) => {
        const strId = String(id);
        setSelectedPeriodos(prev => {
            if (prev.includes('__none__')) {
                return [strId];
            }
            if (prev.length === 0) {
                const remaining = periodosList.map(p => String(p.id_periodo)).filter(pid => pid !== strId);
                return remaining.length > 0 ? remaining : ['__none__'];
            }
            if (prev.includes(strId)) {
                const remaining = prev.filter(i => i !== strId);
                return remaining.length > 0 ? remaining : ['__none__'];
            }
            return [...prev, strId];
        });
    };

    const selectAllPeriodos = () => {
        setSelectedPeriodos([]); // Vacío significa todos
    };

    // Nombres para mostrar en los badges de filtros activos
    const getMunicipioName = (codigo) => {
        const m = municipiosList.find(item => String(item.codigo_municipio) === String(codigo));
        return m ? m.nombre : codigo;
    };

    const getPeriodoName = (id) => {
        const p = periodosList.find(item => String(item.id_periodo) === String(id));
        return p ? formatPeriodo(p) : id;
    };

    const getVariableName = (id) => {
        const v = variablesList.find(item => String(item.id_variable) === String(id));
        return v ? v.nombre : id;
    };

    const formatMunicipiosLabel = (list) => {
        if (!list || list.length === 0) return 'Todos los municipios';
        if (list.includes('__none__')) return 'Ningún municipio';
        if (list.length === 1) return getMunicipioName(list[0]);
        if (list.length <= 2) return list.map(getMunicipioName).join(', ');
        return `${list.length} municipios seleccionados`;
    };

    const formatPeriodosLabel = (list) => {
        if (!list || list.length === 0) return 'Todos los periodos';
        if (list.includes('__none__')) return 'Ningún periodo';
        if (list.length === 1) return getPeriodoName(list[0]);
        return `${list.length} periodos seleccionados`;
    };

    const formatDimensionsLabel = (list) => {
        if (!list || list.length === 0) return 'Todas las categorías';
        if (list.length === 1) return list[0];
        if (list.length <= 2) return list.join(', ');
        return `${list.length} categorías seleccionadas`;
    };

    const municipioButtonLabel = useMemo(
        () => formatMunicipiosLabel(selectedMunicipios),
        [selectedMunicipios, municipiosList]
    );

    const periodoButtonLabel = useMemo(
        () => formatPeriodosLabel(selectedPeriodos),
        [selectedPeriodos, periodosList]
    );

    const dimensionButtonLabel = useMemo(
        () => formatDimensionsLabel(selectedDimensionValores),
        [selectedDimensionValores]
    );

    const hasPendingFilterChanges = useMemo(() => {
        const arrEq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
        return (
            !arrEq(selectedMunicipios, appliedFilters.id_municipio || []) ||
            agruparMunicipios !== appliedFilters.agrupar_municipios ||
            !arrEq(selectedPeriodos, appliedFilters.id_periodo || []) ||
            agruparPeriodos !== appliedFilters.agrupar_periodos ||
            agruparVariables !== appliedFilters.agrupar_variables ||
            (agruparVariables ? '' : selectedVariable) !== (appliedFilters.id_variable || '') ||
            !arrEq(selectedDimensionValores, appliedFilters.dimension_valor || [])
        );
    }, [
        selectedMunicipios,
        agruparMunicipios,
        selectedPeriodos,
        agruparPeriodos,
        agruparVariables,
        selectedVariable,
        selectedDimensionValores,
        appliedFilters
    ]);

    return (
        <div className="d-flex flex-column min-vh-100 bg-light">
            <PublicNavbar />
            
            <Container fluid className="py-4 px-4 flex-grow-1">
                {/* Encabezado Principal */}
                <div className="d-flex align-items-center justify-content-between mb-4 pb-2 border-bottom">
                    <div className="d-flex align-items-center">
                        <Button 
                            variant="outline-secondary" 
                            className="me-3 rounded-circle d-flex p-2 shadow-sm" 
                            onClick={() => navigate('/')}
                            title="Volver al inicio"
                        >
                            <FaArrowLeft size={18} />
                        </Button>
                        <div>
                            <h2 className="mb-0 text-capitalize fw-bold text-dark">
                                Indicadores de <span className="text-primary">{decodedTipo}</span>
                            </h2>
                            <small className="text-muted fs-6">
                                Visualice estadísticas consolidadas, agrupamientos y filtros interactivos estilo macro
                            </small>
                        </div>
                    </div>

                    {selectedIndicador && (
                        <Button
                            variant={showExcelSlicers ? 'primary' : 'outline-primary'}
                            size="sm"
                            className="d-flex align-items-center gap-2 fw-medium shadow-sm px-3 py-2 rounded-3"
                            onClick={() => setShowExcelSlicers(!showExcelSlicers)}
                        >
                            <FaThLarge size={14} /> 
                            {showExcelSlicers ? 'Ocultar Panel de Slicers' : 'Ver Slicers (Estilo Excel)'}
                        </Button>
                    )}
                </div>

                <Row className="g-4">
                    {/* COLUMNA IZQUIERDA: SIDEBAR / MENÚ DE INDICADORES + MAPA DE CALOR */}
                    <Col xs={12} md={4} lg={3}>
                        <Card className="shadow-sm border-0 rounded-4 overflow-hidden mb-4">
                            <Card.Header className="bg-white py-3 px-4 fw-bold border-bottom d-flex justify-content-between align-items-center">
                                <span className="text-dark d-flex align-items-center gap-2">
                                    <FaChartBar className="text-primary" /> Indicadores
                                </span>
                                <Badge bg="primary" pill className="px-2 py-1 fs-7">
                                    {indicadores.length}
                                </Badge>
                            </Card.Header>
                            
                            <ListGroup variant="flush" className="overflow-auto" style={{ maxHeight: '42vh' }}>
                                {loadingIndicadores ? (
                                    <div className="text-center py-5">
                                        <Spinner animation="border" variant="primary" size="sm" />
                                        <p className="text-muted small mt-2 mb-0">Cargando lista...</p>
                                    </div>
                                ) : indicadores.length === 0 ? (
                                    <div className="text-center py-5 px-3">
                                        <p className="text-muted mb-0 small">
                                            No se encontraron indicadores activos clasificados como "{decodedTipo}".
                                        </p>
                                    </div>
                                ) : (
                                    indicadores.map((ind) => {
                                        const isSelected = selectedIndicador?.id_indicador === ind.id_indicador;
                                        return (
                                            <ListGroup.Item
                                                key={ind.id_indicador}
                                                action
                                                active={isSelected}
                                                onClick={() => handleSelectIndicador(ind)}
                                                className={`py-3 px-4 border-bottom transition-all ${isSelected ? 'bg-primary text-white fw-medium' : 'text-dark'}`}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <div className="d-flex justify-content-between align-items-start mb-1">
                                                    <span className="small fw-bold text-uppercase opacity-75">
                                                        {ind.codigo || 'IND'}
                                                    </span>
                                                    {ind.periodicidad && (
                                                        <Badge 
                                                            bg={isSelected ? 'light' : 'secondary'} 
                                                            text={isSelected ? 'primary' : 'white'}
                                                            className="fs-8 fw-normal text-capitalize"
                                                        >
                                                            {ind.periodicidad}
                                                        </Badge>
                                                    )}
                                                </div>
                                                <div className="lh-sm mb-1" style={{ fontSize: '0.95rem' }}>
                                                    {ind.nombre}
                                                </div>
                                                {ind.nombre_secretaria && (
                                                    <div className={`small mt-1 d-flex align-items-center gap-1 ${isSelected ? 'text-white-50' : 'text-muted'}`} style={{ fontSize: '0.8rem' }}>
                                                        <FaBuilding size={11} /> {ind.nombre_secretaria}
                                                    </div>
                                                )}
                                            </ListGroup.Item>
                                        );
                                    })
                                )}
                            </ListGroup>
                        </Card>

                        {/* MAPA DE CALOR MUNICIPAL CON BASE EN LOS FILTROS APLICADOS DEL INDICADOR */}
                        <IndicadorHeatmapMap
                            mapData={dashboardData?.mapData || []}
                            selectedIndicador={selectedIndicador}
                            appliedFilters={appliedFilters}
                            variablesList={variablesList}
                            loading={loadingData}
                        />
                    </Col>

                    {/* COLUMNA DERECHA: NAVBAR DE FILTROS + GRÁFICOS */}
                    <Col xs={12} md={8} lg={9}>
                        {!selectedIndicador ? (
                            <Card className="shadow-sm border-0 rounded-4 p-5 text-center bg-white">
                                <Card.Body className="py-5">
                                    <div className="mb-3">
                                        <div className="rounded-circle bg-light d-inline-flex justify-content-center align-items-center" style={{ width: '80px', height: '80px' }}>
                                            <FaInfoCircle className="fs-1 text-secondary opacity-50" />
                                        </div>
                                    </div>
                                    <h4 className="fw-bold text-secondary mb-2">Ningún Indicador Seleccionado</h4>
                                    <p className="text-muted mb-0 max-w-md mx-auto">
                                        Por favor seleccione un indicador de la barra lateral izquierda para explorar sus filtros y visualizaciones estadísticas.
                                    </p>
                                </Card.Body>
                            </Card>
                        ) : (
                            <>
                                {/* PANEL COLLAPSIBLE DE SLICERS INTERACTIVOS (ESTILO EXCEL EXACTO) */}
                                <Collapse in={showExcelSlicers}>
                                    <div className="mb-4">
                                        <Card className="shadow-sm border-0 rounded-4 bg-white p-3 border-top border-primary border-3">
                                            <div className="d-flex align-items-center justify-content-between mb-3 pb-2 border-bottom">
                                                <div className="d-flex align-items-center gap-2">
                                                    <FaThLarge className="text-primary" />
                                                    <h6 className="fw-bold mb-0 text-dark">Segmentación de Datos (Slicers Interactivos)</h6>
                                                </div>
                                                <div className="d-flex align-items-center gap-2">
                                                    {hasPendingFilterChanges && (
                                                        <Badge bg="warning" text="dark" className="fw-normal">
                                                            Cambios pendientes
                                                        </Badge>
                                                    )}
                                                    <Button 
                                                        variant={hasPendingFilterChanges ? 'warning' : 'primary'}
                                                        size="sm" 
                                                        onClick={handleApplyFilters}
                                                        className={`d-flex align-items-center gap-1 px-3 shadow-sm fw-medium ${hasPendingFilterChanges ? 'text-dark' : ''}`}
                                                    >
                                                        <FaFilter size={12} /> Actualizar Gráfica
                                                    </Button>
                                                </div>
                                            </div>

                                            <Row className="g-3">
                                                {/* SLICER 1: MUNICIPIO */}
                                                <Col xs={12} md={uniqueDimensionOptions.length > 0 ? 7 : 12}>
                                                    <Card className="border bg-light rounded-3 h-100">
                                                        <Card.Header className="bg-white py-2 px-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
                                                            <span className="fw-bold small text-dark d-flex align-items-center gap-2">
                                                                <FaBuilding className="text-primary" /> Municipio
                                                                {filterMeta && (
                                                                    <Badge bg="light" text="secondary" className="border fw-normal" style={{ fontSize: '0.7rem' }}>
                                                                        {slicerMunicipiosGrouped.available.length} / {municipiosList.length} disp.
                                                                    </Badge>
                                                                )}
                                                            </span>
                                                            <div className="d-flex align-items-center gap-2">
                                                                <Button 
                                                                    variant="link" 
                                                                    size="sm" 
                                                                    className="p-0 small text-decoration-none"
                                                                    onClick={selectAllMunicipios}
                                                                >
                                                                    Todos
                                                                </Button>
                                                                <span className="text-muted">|</span>
                                                                <Button 
                                                                    variant="link" 
                                                                    size="sm" 
                                                                    className="p-0 small text-decoration-none text-danger"
                                                                    onClick={deselectAllMunicipios}
                                                                >
                                                                    Ninguno
                                                                </Button>
                                                            </div>
                                                        </Card.Header>
                                                        <Card.Body className="p-2" style={{ maxHeight: '220px', overflowY: 'auto' }}>
                                                            {slicerMunicipiosGrouped.available.length === 0 ? (
                                                                <div className="text-muted small text-center py-2">
                                                                    No hay municipios con registros para los filtros seleccionados.
                                                                </div>
                                                            ) : (
                                                                <div className="d-flex flex-wrap gap-1">
                                                                    {slicerMunicipiosGrouped.available.map(mun => {
                                                                        const strCod = String(mun.codigo_municipio);
                                                                        const isSelected = selectedMunicipios.length === 0 || selectedMunicipios.includes(strCod);
                                                                        return (
                                                                            <Button
                                                                                key={mun.id_municipio}
                                                                                size="sm"
                                                                                variant={isSelected ? 'success' : 'outline-secondary'}
                                                                                className={`px-2 py-1 small rounded-2 text-truncate ${isSelected ? 'fw-semibold text-white' : 'opacity-75'}`}
                                                                                style={{ minWidth: '95px', maxWidth: '140px', fontSize: '0.8rem' }}
                                                                                onClick={() => toggleMunicipioSlicer(strCod)}
                                                                                title={mun.nombre}
                                                                            >
                                                                                {mun.nombre}
                                                                            </Button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            )}

                                                            {slicerMunicipiosGrouped.unavailable.length > 0 && (
                                                                <div className="mt-2 pt-2 border-top">
                                                                    <div className="text-muted mb-1" style={{ fontSize: '0.72rem' }}>
                                                                        No disponibles con la selección actual ({slicerMunicipiosGrouped.unavailable.length}):
                                                                    </div>
                                                                    <div className="d-flex flex-wrap gap-1">
                                                                        {slicerMunicipiosGrouped.unavailable.map(mun => (
                                                                            <Button
                                                                                key={mun.id_municipio}
                                                                                size="sm"
                                                                                variant="outline-secondary"
                                                                                disabled
                                                                                className="px-2 py-1 small rounded-2 text-truncate opacity-50 bg-white"
                                                                                style={{ minWidth: '95px', maxWidth: '140px', fontSize: '0.78rem', cursor: 'not-allowed' }}
                                                                                title={`${mun.nombre}: sin datos disponibles para la selección actual`}
                                                                            >
                                                                                {mun.nombre}
                                                                            </Button>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </Card.Body>
                                                    </Card>
                                                </Col>

                                                {/* SLICER 2: DESAGREGACIÓN / DIMENSIÓN (MULTI-SELECCIÓN) */}
                                                {uniqueDimensionOptions.length > 0 && (
                                                    <Col xs={12} md={5}>
                                                        <Card className="border bg-light rounded-3 h-100">
                                                            <Card.Header className="bg-white py-2 px-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
                                                                <span className="fw-bold small text-dark d-flex align-items-center gap-2">
                                                                    <FaLayerGroup className="text-success" /> Desagregación
                                                                    {filterMeta && (
                                                                        <Badge bg="light" text="secondary" className="border fw-normal" style={{ fontSize: '0.7rem' }}>
                                                                            {availableDimensionValues.size} / {uniqueDimensionOptions.length} disp.
                                                                        </Badge>
                                                                    )}
                                                                    {selectedDimensionValores.length > 0 && (
                                                                        <Badge bg="primary" pill style={{ fontSize: '0.68rem' }}>
                                                                            {selectedDimensionValores.length} sel.
                                                                        </Badge>
                                                                    )}
                                                                </span>
                                                                <Button 
                                                                    variant="link" 
                                                                    size="sm" 
                                                                    className="p-0 small text-decoration-none"
                                                                    onClick={selectAllDimensions}
                                                                >
                                                                    Todas
                                                                </Button>
                                                            </Card.Header>
                                                            <Card.Body className="p-2 d-flex flex-column" style={{ maxHeight: '220px' }}>
                                                                {uniqueDimensionOptions.length > 10 && (
                                                                    <div className="input-group input-group-sm mb-2 flex-shrink-0">
                                                                        <span className="input-group-text bg-white border-end-0 py-0">
                                                                            <FaSearch size={10} className="text-muted" />
                                                                        </span>
                                                                        <Form.Control
                                                                            type="text"
                                                                            size="sm"
                                                                            placeholder="Filtrar desagregación..."
                                                                            value={slicerDimSearchTerm}
                                                                            onChange={(e) => setSlicerDimSearchTerm(e.target.value)}
                                                                            className="border-start-0 shadow-none"
                                                                            style={{ fontSize: '0.78rem' }}
                                                                        />
                                                                        {slicerDimSearchTerm && (
                                                                            <Button
                                                                                variant="outline-secondary"
                                                                                size="sm"
                                                                                className="py-0 px-2"
                                                                                onClick={() => setSlicerDimSearchTerm('')}
                                                                                title="Limpiar búsqueda"
                                                                            >
                                                                                <FaTimes size={10} />
                                                                            </Button>
                                                                        )}
                                                                    </div>
                                                                )}

                                                                <div className="overflow-auto flex-grow-1">
                                                                    {slicerDimensionsGrouped.available.length === 0 ? (
                                                                        <div className="text-muted small text-center py-2">
                                                                            No hay variables de desagregación disponibles.
                                                                        </div>
                                                                    ) : (
                                                                        <div className="d-flex flex-wrap gap-1">
                                                                            {slicerDimensionsGrouped.available.map(opt => {
                                                                                const isSel = selectedDimensionValores.includes(opt.valor);
                                                                                return (
                                                                                    <Button
                                                                                        key={opt.valor}
                                                                                        size="sm"
                                                                                        variant={isSel ? 'primary' : 'outline-secondary'}
                                                                                        className={`px-2 py-1 small rounded-2 text-truncate ${isSel ? 'fw-bold' : 'bg-white'}`}
                                                                                        style={{ fontSize: '0.8rem', maxWidth: '180px' }}
                                                                                        onClick={() => toggleDimension(opt.valor)}
                                                                                        title={opt.valor}
                                                                                    >
                                                                                        {opt.valor}
                                                                                    </Button>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    )}

                                                                    {slicerDimensionsGrouped.unavailable.length > 0 && (
                                                                        <div className="mt-2 pt-2 border-top">
                                                                            <div className="text-muted mb-1" style={{ fontSize: '0.72rem' }}>
                                                                                No disponibles ({slicerDimensionsGrouped.unavailable.length}):
                                                                            </div>
                                                                            <div className="d-flex flex-wrap gap-1">
                                                                                {slicerDimensionsGrouped.unavailable.map(opt => (
                                                                                    <Button
                                                                                        key={opt.valor}
                                                                                        size="sm"
                                                                                        variant="outline-secondary"
                                                                                        disabled
                                                                                        className="px-2 py-1 small rounded-2 text-truncate opacity-50 bg-white"
                                                                                        style={{ fontSize: '0.78rem', maxWidth: '180px', cursor: 'not-allowed' }}
                                                                                        title={`${opt.valor}: no disponible en los municipios seleccionados`}
                                                                                    >
                                                                                        {opt.valor}
                                                                                    </Button>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </Card.Body>
                                                        </Card>
                                                    </Col>
                                                )}
                                            </Row>
                                        </Card>
                                    </div>
                                </Collapse>

                                {/* NAVBAR DE FILTROS SUPERIOR (COMPLETO CON MULTI-SELECCIÓN Y AGRUPAMIENTO) */}
                                <Card className="shadow-sm border-0 rounded-4 mb-4 bg-white p-3">
                                    <Form onSubmit={handleApplyFilters}>
                                        <Row className="g-3 align-items-start">
                                            {/* FILTRO 1: MUNICIPIO (MULTI-SELECT + TOGGLE AGRUPAR) */}
                                            <Col xs={12} sm={6} md={3}>
                                                <Form.Label className="small fw-semibold text-secondary mb-1 d-flex justify-content-between align-items-center">
                                                    <span>Municipio</span>
                                                    {selectedMunicipios.length > 0 && !selectedMunicipios.includes('__none__') && (
                                                        <span className="badge bg-primary-subtle text-primary fw-bold" style={{ fontSize: '0.7rem' }}>
                                                            {selectedMunicipios.length} sel.
                                                        </span>
                                                    )}
                                                </Form.Label>
                                                
                                                <Dropdown autoClose="outside" className="w-100">
                                                    <Dropdown.Toggle 
                                                        variant="outline-secondary" 
                                                        size="sm" 
                                                        className="w-100 text-truncate text-start d-flex justify-content-between align-items-center border-secondary border-opacity-25 shadow-none"
                                                    >
                                                        <span className="text-truncate">{municipioButtonLabel}</span>
                                                    </Dropdown.Toggle>

                                                    <Dropdown.Menu className="p-2 shadow-lg border-0 rounded-3" style={{ minWidth: '280px', maxHeight: '350px' }}>
                                                        <div className="mb-2">
                                                            <div className="input-group input-group-sm">
                                                                <span className="input-group-text bg-light border-end-0">
                                                                    <FaSearch size={11} className="text-muted" />
                                                                </span>
                                                                <Form.Control
                                                                    type="text"
                                                                    placeholder="Buscar municipio..."
                                                                    size="sm"
                                                                    value={munSearchTerm}
                                                                    onChange={(e) => setMunSearchTerm(e.target.value)}
                                                                    className="border-start-0"
                                                                />
                                                            </div>
                                                        </div>

                                                        <div className="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom px-1">
                                                            <Button variant="link" size="sm" className="p-0 text-decoration-none small text-primary" onClick={selectAllMunicipios}>
                                                                Seleccionar todos
                                                            </Button>
                                                            <Button variant="link" size="sm" className="p-0 text-decoration-none small text-danger" onClick={deselectAllMunicipios}>
                                                                Limpiar
                                                            </Button>
                                                        </div>

                                                        <div className="overflow-auto" style={{ maxHeight: '220px' }}>
                                                            {dropdownMunicipiosGrouped.available.map(mun => {
                                                                const strCod = String(mun.codigo_municipio);
                                                                const isChecked = selectedMunicipios.length === 0 || selectedMunicipios.includes(strCod);
                                                                return (
                                                                    <Form.Check
                                                                        key={mun.id_municipio}
                                                                        type="checkbox"
                                                                        id={`chk-mun-${mun.id_municipio}`}
                                                                        label={mun.nombre}
                                                                        checked={isChecked}
                                                                        onChange={() => toggleMunicipioDropdown(strCod)}
                                                                        className="py-1 px-2 small rounded hover-bg"
                                                                    />
                                                                );
                                                            })}
                                                            {dropdownMunicipiosGrouped.unavailable.length > 0 && (
                                                                <>
                                                                    <div className="border-top mt-2 pt-1 px-2 text-muted" style={{ fontSize: '0.72rem' }}>
                                                                        No disponibles ({dropdownMunicipiosGrouped.unavailable.length})
                                                                    </div>
                                                                    {dropdownMunicipiosGrouped.unavailable.map(mun => (
                                                                        <Form.Check
                                                                            key={mun.id_municipio}
                                                                            type="checkbox"
                                                                            id={`chk-mun-disabled-${mun.id_municipio}`}
                                                                            label={mun.nombre}
                                                                            checked={false}
                                                                            disabled
                                                                            className="py-1 px-2 small text-muted opacity-50"
                                                                        />
                                                                    ))}
                                                                </>
                                                            )}
                                                            {dropdownMunicipiosGrouped.available.length === 0 && dropdownMunicipiosGrouped.unavailable.length === 0 && (
                                                                <div className="text-muted small text-center py-2">
                                                                    Sin coincidencias
                                                                </div>
                                                            )}
                                                        </div>
                                                    </Dropdown.Menu>
                                                </Dropdown>

                                                {/* OPCIÓN: AGRUPAR POR MUNICIPIOS */}
                                                <div className="mt-2 pt-1 border-top">
                                                    <Form.Check 
                                                        type="switch"
                                                        id="switch-agrupar-municipios"
                                                        label={<span className="small fw-semibold text-dark">Agrupar por municipios</span>}
                                                        checked={agruparMunicipios}
                                                        onChange={(e) => setAgruparMunicipios(e.target.checked)}
                                                        title="Suma los valores agrupados por municipios en una sola cifra consolidada"
                                                    />
                                                    <small className="text-muted d-block" style={{ fontSize: '0.72rem', lineHeight: '1.1' }}>
                                                        {agruparMunicipios ? 'Suma valores de municipios' : 'Desglosado por municipio'}
                                                    </small>
                                                </div>
                                            </Col>

                                            {/* FILTRO 2: PERIODO (MULTI-SELECT + AGRUPAMIENTO DE PERIODOS) */}
                                            <Col xs={12} sm={6} md={3}>
                                                <Form.Label className="small fw-semibold text-secondary mb-1 d-flex justify-content-between align-items-center">
                                                    <span>Periodo</span>
                                                    {selectedPeriodos.length > 0 && !selectedPeriodos.includes('__none__') && (
                                                        <span className="badge bg-primary-subtle text-primary fw-bold" style={{ fontSize: '0.7rem' }}>
                                                            {selectedPeriodos.length} sel.
                                                        </span>
                                                    )}
                                                </Form.Label>

                                                <Dropdown autoClose="outside" className="w-100">
                                                    <Dropdown.Toggle 
                                                        variant="outline-secondary" 
                                                        size="sm" 
                                                        className="w-100 text-truncate text-start d-flex justify-content-between align-items-center border-secondary border-opacity-25 shadow-none"
                                                        disabled={periodosList.length === 0}
                                                    >
                                                        <span className="text-truncate">{periodoButtonLabel}</span>
                                                    </Dropdown.Toggle>

                                                    <Dropdown.Menu className="p-2 shadow-lg border-0 rounded-3" style={{ minWidth: '260px', maxHeight: '300px' }}>
                                                        <div className="d-flex justify-content-between mb-2 pb-1 border-bottom px-1">
                                                            <Button variant="link" size="sm" className="p-0 text-decoration-none small text-primary" onClick={selectAllPeriodos}>
                                                                Todos los periodos
                                                            </Button>
                                                            <Button variant="link" size="sm" className="p-0 text-decoration-none small text-danger" onClick={() => setSelectedPeriodos(['__none__'])}>
                                                                Limpiar
                                                            </Button>
                                                        </div>

                                                        <div className="overflow-auto" style={{ maxHeight: '200px' }}>
                                                            {periodosList.map(per => {
                                                                const strId = String(per.id_periodo);
                                                                const isChecked = selectedPeriodos.length === 0 || selectedPeriodos.includes(strId);
                                                                return (
                                                                    <Form.Check
                                                                        key={per.id_periodo}
                                                                        type="checkbox"
                                                                        id={`chk-per-${per.id_periodo}`}
                                                                        label={formatPeriodo(per)}
                                                                        checked={isChecked}
                                                                        onChange={() => togglePeriodo(strId)}
                                                                        className="py-1 px-2 small rounded hover-bg"
                                                                    />
                                                                );
                                                            })}
                                                        </div>
                                                    </Dropdown.Menu>
                                                </Dropdown>

                                                {/* OPCIÓN: AGRUPAMIENTO DE PERIODOS */}
                                                <div className="mt-2 pt-1 border-top">
                                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                                        <span className="small fw-semibold text-dark" style={{ fontSize: '0.78rem' }}>
                                                            Agrupamiento periodo:
                                                        </span>
                                                    </div>
                                                    <Form.Select
                                                        size="sm"
                                                        value={agruparPeriodos}
                                                        onChange={(e) => setAgruparPeriodos(e.target.value)}
                                                        className="border-secondary border-opacity-25 shadow-none py-1"
                                                        style={{ fontSize: '0.8rem' }}
                                                    >
                                                        <option value="ninguno">Sin agrupar (Detallado)</option>
                                                        <option value="anio">Agrupar por Año</option>
                                                        <option value="todos">Consolidar todos los periodos</option>
                                                    </Form.Select>
                                                </div>
                                            </Col>

                                            {/* FILTRO 3: VARIABLE (AGRUPAR TODAS LAS VARIABLES O SELECCIONAR ESPECÍFICA) */}
                                            <Col xs={12} sm={6} md={3}>
                                                <Form.Label className="small fw-semibold text-secondary mb-1">
                                                    Variables
                                                </Form.Label>

                                                {!agruparVariables ? (
                                                    <Form.Select 
                                                        size="sm"
                                                        value={selectedVariable}
                                                        onChange={(e) => setSelectedVariable(e.target.value)}
                                                        className="border-secondary border-opacity-25 shadow-none"
                                                        disabled={variablesList.length === 0}
                                                    >
                                                        <option value="">Todas las variables</option>
                                                        {variablesList.map(v => (
                                                            <option key={v.id_variable} value={v.id_variable}>
                                                                {v.nombre} {v.unidad ? `(${v.unidad})` : ''}
                                                            </option>
                                                        ))}
                                                    </Form.Select>
                                                ) : (
                                                    <div className="form-control form-control-sm bg-light border-secondary border-opacity-25 text-muted d-flex align-items-center">
                                                        <span className="small fw-medium text-primary">
                                                            Todas las variables agrupadas ({variablesList.length})
                                                        </span>
                                                    </div>
                                                )}

                                                {/* OPCIÓN: AGRUPAR TODAS LAS VARIABLES */}
                                                <div className="mt-2 pt-1 border-top">
                                                    <Form.Check 
                                                        type="switch"
                                                        id="switch-agrupar-variables"
                                                        label={<span className="small fw-semibold text-dark">Agrupar todas las variables</span>}
                                                        checked={agruparVariables}
                                                        onChange={(e) => setAgruparVariables(e.target.checked)}
                                                        title="Muestra todas las variables comparadas en el gráfico y la tabla"
                                                    />
                                                    <small className="text-muted d-block" style={{ fontSize: '0.72rem', lineHeight: '1.1' }}>
                                                        {agruparVariables ? 'Compara todas las series' : 'Filtrar variable específica'}
                                                    </small>
                                                </div>
                                            </Col>

                                            {/* FILTRO 4 / BOTONES DE ACCIÓN */}
                                            <Col xs={12} sm={6} md={3} className="d-flex flex-column justify-content-between h-100">
                                                {/* Desagregación / Dimensión si existe (MULTI-SELECCIÓN) */}
                                                {uniqueDimensionOptions.length > 0 ? (
                                                    <div className="mb-2">
                                                        <Form.Label className="small fw-semibold text-secondary mb-1 d-flex justify-content-between align-items-center">
                                                            <span>Desagregación / Dimensión</span>
                                                            {selectedDimensionValores.length > 0 && (
                                                                <span className="badge bg-success-subtle text-success fw-bold" style={{ fontSize: '0.7rem' }}>
                                                                    {selectedDimensionValores.length} sel.
                                                                </span>
                                                            )}
                                                        </Form.Label>
                                                        <Dropdown autoClose="outside" className="w-100">
                                                            <Dropdown.Toggle
                                                                variant="outline-secondary"
                                                                size="sm"
                                                                className="w-100 text-truncate text-start d-flex justify-content-between align-items-center border-secondary border-opacity-25 shadow-none"
                                                            >
                                                                <span className="text-truncate">{dimensionButtonLabel}</span>
                                                            </Dropdown.Toggle>

                                                            <Dropdown.Menu align="end" className="p-2 shadow-lg border-0 rounded-3" style={{ minWidth: '280px', maxHeight: '350px' }}>
                                                                <div className="mb-2">
                                                                    <div className="input-group input-group-sm">
                                                                        <span className="input-group-text bg-light border-end-0">
                                                                            <FaSearch size={11} className="text-muted" />
                                                                        </span>
                                                                        <Form.Control
                                                                            type="text"
                                                                            placeholder="Buscar desagregación..."
                                                                            size="sm"
                                                                            value={dimSearchTerm}
                                                                            onChange={(e) => setDimSearchTerm(e.target.value)}
                                                                            className="border-start-0"
                                                                        />
                                                                    </div>
                                                                </div>

                                                                <div className="d-flex justify-content-between align-items-center mb-2 pb-1 border-bottom px-1">
                                                                    <Button variant="link" size="sm" className="p-0 text-decoration-none small text-primary" onClick={selectAllDimensions}>
                                                                        Todas las categorías
                                                                    </Button>
                                                                    <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                                                                        {availableDimensionValues.size} disp.
                                                                    </span>
                                                                </div>

                                                                <div className="overflow-auto" style={{ maxHeight: '220px' }}>
                                                                    {dropdownDimensionsGrouped.available.map((opt, idx) => {
                                                                        const isChecked = selectedDimensionValores.includes(opt.valor);
                                                                        return (
                                                                            <Form.Check
                                                                                key={opt.valor}
                                                                                type="checkbox"
                                                                                id={`chk-dim-${idx}`}
                                                                                label={opt.valor}
                                                                                checked={isChecked}
                                                                                onChange={() => toggleDimension(opt.valor)}
                                                                                className="py-1 px-2 small rounded hover-bg"
                                                                            />
                                                                        );
                                                                    })}
                                                                    {dropdownDimensionsGrouped.unavailable.length > 0 && (
                                                                        <>
                                                                            <div className="border-top mt-2 pt-1 px-2 text-muted" style={{ fontSize: '0.72rem' }}>
                                                                                No disponibles ({dropdownDimensionsGrouped.unavailable.length})
                                                                            </div>
                                                                            {dropdownDimensionsGrouped.unavailable.map((opt, idx) => (
                                                                                <Form.Check
                                                                                    key={opt.valor}
                                                                                    type="checkbox"
                                                                                    id={`chk-dim-disabled-${idx}`}
                                                                                    label={opt.valor}
                                                                                    checked={false}
                                                                                    disabled
                                                                                    className="py-1 px-2 small text-muted opacity-50"
                                                                                />
                                                                            ))}
                                                                        </>
                                                                    )}
                                                                    {dropdownDimensionsGrouped.available.length === 0 && dropdownDimensionsGrouped.unavailable.length === 0 && (
                                                                        <div className="text-muted small text-center py-2">
                                                                            Sin coincidencias
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </Dropdown.Menu>
                                                        </Dropdown>
                                                    </div>
                                                ) : (
                                                    <div className="mb-2">
                                                        <Form.Label className="small fw-semibold text-secondary mb-1">
                                                            Acciones de Filtro
                                                        </Form.Label>
                                                        <div className="small text-muted py-1">
                                                            Presione aplicar para refrescar el cálculo
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="d-flex gap-2 mt-auto pt-2">
                                                    <Button 
                                                        type="submit" 
                                                        variant={hasPendingFilterChanges ? 'warning' : 'primary'}
                                                        size="sm" 
                                                        className={`flex-grow-1 d-flex align-items-center justify-content-center gap-1 fw-medium shadow-sm py-2 ${hasPendingFilterChanges ? 'text-dark' : ''}`}
                                                        disabled={loadingData}
                                                    >
                                                        <FaFilter size={12} /> Aplicar Filtros
                                                    </Button>
                                                    <Button 
                                                        type="button" 
                                                        variant="outline-secondary" 
                                                        size="sm" 
                                                        onClick={handleClearFilters}
                                                        title="Limpiar filtros"
                                                        className="d-flex align-items-center justify-content-center px-3"
                                                        disabled={loadingData}
                                                    >
                                                        <FaRedo size={12} />
                                                    </Button>
                                                </div>
                                            </Col>
                                        </Row>
                                    </Form>
                                </Card>

                                {/* TARJETA DE INFORMACIÓN DEL INDICADOR SELECCIONADO */}
                                <Card className="shadow-sm border-0 rounded-4 mb-4 bg-white border-start border-primary border-4">
                                    <Card.Body className="p-4">
                                        <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                                            <h3 className="fw-bold text-dark mb-0">
                                                {selectedIndicador.nombre}
                                            </h3>
                                            <div className="d-flex flex-wrap gap-2 align-items-center">
                                                {selectedIndicador.codigo && (
                                                    <Badge bg="secondary" className="px-2 py-1">
                                                        Código: {selectedIndicador.codigo}
                                                    </Badge>
                                                )}
                                                {selectedIndicador.periodicidad && (
                                                    <Badge bg="info" text="white" className="px-2 py-1 d-flex align-items-center gap-1 text-capitalize">
                                                        <FaCalendarAlt size={11} /> {selectedIndicador.periodicidad}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>

                                        {selectedIndicador.descripcion && (
                                            <p className="text-muted mb-3 fs-6">
                                                {selectedIndicador.descripcion}
                                            </p>
                                        )}

                                        <div className="d-flex flex-wrap gap-4 pt-2 border-top small text-secondary">
                                            {selectedIndicador.nombre_secretaria && (
                                                <div>
                                                    <strong>Secretaría:</strong> {selectedIndicador.nombre_secretaria}
                                                </div>
                                            )}
                                            {selectedIndicador.unidad_base && (
                                                <div>
                                                    <strong>Unidad Base:</strong> {selectedIndicador.unidad_base}
                                                </div>
                                            )}
                                            {selectedIndicador.tendencia_deseada && (
                                                <div>
                                                    <strong>Tendencia deseada:</strong>{' '}
                                                    <span className="text-capitalize">{selectedIndicador.tendencia_deseada}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Badges de filtros aplicados actualmente */}
                                        <div className="mt-3 pt-3 border-top d-flex flex-wrap align-items-center gap-2">
                                            <span className="small fw-bold text-muted me-1">Estado de filtros:</span>
                                            
                                            {/* Municipio Badge */}
                                            <Badge
                                                bg="light"
                                                text="dark"
                                                className="border border-primary px-2 py-1 fw-normal shadow-sm"
                                                title={appliedFilters.id_municipio?.length > 0 && !appliedFilters.id_municipio.includes('__none__') ? appliedFilters.id_municipio.map(getMunicipioName).join(', ') : ''}
                                            >
                                                Municipios: <strong className="text-primary">{formatMunicipiosLabel(appliedFilters.id_municipio)}</strong>
                                                {' '}
                                                <span className="badge bg-primary ms-1" style={{ fontSize: '0.7rem' }}>
                                                    {appliedFilters.agrupar_municipios ? 'Agrupados (Suma)' : 'Desglosados'}
                                                </span>
                                            </Badge>

                                            {/* Periodo Badge */}
                                            <Badge bg="light" text="dark" className="border border-primary px-2 py-1 fw-normal shadow-sm">
                                                Periodos: <strong className="text-primary">{formatPeriodosLabel(appliedFilters.id_periodo)}</strong>
                                                {' '}
                                                <span className="badge bg-secondary ms-1" style={{ fontSize: '0.7rem' }}>
                                                    {appliedFilters.agrupar_periodos === 'anio' ? 'Por Año' : appliedFilters.agrupar_periodos === 'todos' ? 'Total Periodo' : 'Detalle'}
                                                </span>
                                            </Badge>

                                            {/* Variables Badge */}
                                            <Badge bg="light" text="dark" className="border border-primary px-2 py-1 fw-normal shadow-sm">
                                                Variables: <strong className="text-primary">
                                                    {appliedFilters.agrupar_variables ? 'Todas agrupadas' : (getVariableName(appliedFilters.id_variable) || 'Todas')}
                                                </strong>
                                            </Badge>

                                            {/* Dimensión si aplica */}
                                            {Array.isArray(appliedFilters.dimension_valor) && appliedFilters.dimension_valor.length > 0 && (
                                                <Badge
                                                    bg="light"
                                                    text="dark"
                                                    className="border border-success px-2 py-1 fw-normal shadow-sm"
                                                    title={appliedFilters.dimension_valor.join(', ')}
                                                >
                                                    Desagregación: <strong className="text-success">{formatDimensionsLabel(appliedFilters.dimension_valor)}</strong>
                                                </Badge>
                                            )}

                                            <Button 
                                                variant="link" 
                                                size="sm" 
                                                className="p-0 text-decoration-none small text-danger ms-2"
                                                onClick={handleClearFilters}
                                            >
                                                Restablecer filtros
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>

                                {/* PANEL PRINCIPAL DE GRÁFICOS Y TABLA DE DATOS */}
                                <Card className="shadow-sm border-0 rounded-4 bg-white p-4">
                                    <Card.Header className="bg-white px-0 pt-0 pb-3 mb-3 border-bottom d-flex justify-content-between align-items-center">
                                        <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                                            <FaChartBar className="text-primary" /> Visualización Estadística y Gráficos
                                        </h5>
                                        <span className="small text-muted">
                                            {appliedFilters.agrupar_municipios ? 'Consolidado general' : 'Detalle por municipio'}
                                        </span>
                                    </Card.Header>

                                    <Card.Body className="px-0 py-2">
                                        {loadingData ? (
                                            <div className="text-center py-5 my-4">
                                                <Spinner animation="border" variant="primary" />
                                                <p className="text-muted mt-3 mb-0">Calculando agrupamientos y visualizaciones estadísticas...</p>
                                            </div>
                                        ) : (!dashboardData || ((!dashboardData.charts || dashboardData.charts.length === 0) && (!dashboardData.series || dashboardData.series.length === 0) && (!dashboardData.flatData || dashboardData.flatData.length === 0))) ? (
                                            <Alert variant="light" className="text-center border py-5 my-2 rounded-3">
                                                <FaInfoCircle className="text-secondary fs-3 mb-3" />
                                                <h6 className="fw-bold text-dark">No hay datos disponibles para graficar</h6>
                                                <p className="text-muted small mb-0 max-w-md mx-auto">
                                                    Los filtros actuales no devuelven registros, o el indicador seleccionado aún no tiene datos cargados.
                                                </p>
                                            </Alert>
                                        ) : (
                                            <DashboardCharts dashboardData={dashboardData} />
                                        )}
                                    </Card.Body>
                                </Card>
                            </>
                        )}
                    </Col>
                </Row>

                {/* AL FINAL DEL DASHBOARD PÚBLICO DE DISPONIBILIDAD: MAPA MULTICAPA RECIA - UPRA */}
                {decodedTipo.trim().toLowerCase() === 'disponibilidad' && (
                    <DisponibilidadReciaMap />
                )}
            </Container>

            <PublicFooter />
        </div>
    );
};

export default TypeIndicatorsPage;
