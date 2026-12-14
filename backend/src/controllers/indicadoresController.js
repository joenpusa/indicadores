const IndicadoresModel = require('../models/indicadoresModel');
const VariablesModel = require('../models/variablesModel');
const GraficosModel = require('../models/graficosModel');
const RegistrosModel = require('../models/registrosModel');
const PeriodosModel = require('../models/periodosModel');

const RegistrosDAO = require('../daos/registrosDao');
const ValoresDAO = require('../daos/valoresDao');
const xlsx = require('xlsx');

// Normaliza encabezados para cruce tolerante a espacios, saltos de línea y tildes básicas
const normalizeColKey = (str) => String(str ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const stripAccents = (str) => normalizeColKey(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

// Limpia y convierte valores numéricos con símbolos como %, $, COP, espacios internos, comas decimales o guiones de vacío
const parseNumericCell = (rawVal, formattedVal = null) => {
    if (rawVal === undefined || rawVal === null) return { empty: true, value: null };

    // Si Excel ya entregó un número nativo
    if (typeof rawVal === 'number') {
        if (isNaN(rawVal) || !isFinite(rawVal)) return { empty: false, valid: false };
        // Si la celda en Excel tiene formato porcentaje (ej. usuario escribió 42.5% y Excel guardó 0.425 con texto '42.5%')
        if (formattedVal !== null && formattedVal !== undefined && String(formattedVal).includes('%')) {
            const pctVal = Number((rawVal * 100).toPrecision(12));
            return { empty: false, valid: true, value: pctVal };
        }
        return { empty: false, valid: true, value: rawVal };
    }

    const strRaw = String(rawVal).trim();
    if (
        strRaw === '' ||
        strRaw === '-' ||
        strRaw === '--' ||
        strRaw === '–' ||
        strRaw === '—' ||
        /^(n\/?a|n\.?d\.?|s\/?d|null)$/i.test(strRaw)
    ) {
        return { empty: true, value: null };
    }

    // Reemplazar signos menos Unicode por guion ASCII, quitar símbolos de moneda, %, espacios
    let cleaned = strRaw
        .replace(/[−–—]/g, '-')
        .replace(/\b(COP|USD|EUR)\b/gi, '')
        .replace(/[$%€\s\u00A0]/g, '');

    // Manejo de separadores de miles y decimales (coma vs punto)
    const hasComma = cleaned.includes(',');
    const hasDot = cleaned.includes('.');

    if (hasComma && hasDot) {
        if (cleaned.lastIndexOf(',') > cleaned.lastIndexOf('.')) {
            // Formato colombiano/europeo: 1.192,60 -> 1192.60
            cleaned = cleaned.replace(/\./g, '').replace(',', '.');
        } else {
            // Formato anglosajón: 1,192.60 -> 1192.60
            cleaned = cleaned.replace(/,/g, '');
        }
    } else if (hasComma) {
        const commaCount = (cleaned.match(/,/g) || []).length;
        if (commaCount > 1) {
            cleaned = cleaned.replace(/,/g, '');
        } else {
            cleaned = cleaned.replace(',', '.');
        }
    }

    const num = Number(cleaned);
    if (cleaned === '' || isNaN(num) || !isFinite(num)) {
        return { empty: false, valid: false };
    }

    return { empty: false, valid: true, value: num };
};

class IndicadoresController {
    static async checkMutationPermission(req, idIndicador = null) {
        if (!req.user) throw new Error('Usuario no autenticado.');
        if (parseInt(req.user.role) === 1 || parseInt(req.user.rol_id) === 1) return true; // Administrador tiene permiso global
        if (req.user.tipo_permiso !== 'editar') {
            throw new Error('Su rol sólo tiene permisos de consulta, no puede realizar modificaciones.');
        }
        if (idIndicador) {
            const indicador = await IndicadoresModel.getIndicadorById(idIndicador);
            if (!indicador) throw new Error('Indicador no encontrado.');
            if (req.user.id_secretaria && parseInt(indicador.id_secretaria) !== parseInt(req.user.id_secretaria)) {
                throw new Error('No tiene permisos sobre los indicadores de esta secretaría.');
            }
        }
        return true;
    }

    // --- Data Loading ---

    // Download Excel Template
    static async descargarPlantilla(req, res) {
        try {
            const { id } = req.params;
            const variables = await VariablesModel.getVariablesByIndicador(id);
            const indicador = await IndicadoresModel.getIndicadorById(id);

            if (!indicador) return res.status(404).json({ message: 'Indicador no encontrado' });

            // Define headers (normalizando espacios extremos de los nombres de variables)
            const headers = ['Codigo Municipio', 'Periodo', 'Descripcion'];
            variables.forEach(v => headers.push(String(v.nombre || '').replace(/[\r\n\t]+/g, ' ').trim()));

            // Create workbook
            const wb = xlsx.utils.book_new();
            const ws = xlsx.utils.aoa_to_sheet([headers]);

            // Ajustar ancho de columnas para mejor legibilidad en Excel
            ws['!cols'] = headers.map(h => ({ wch: Math.max(String(h).length + 4, 18) }));

            xlsx.utils.book_append_sheet(wb, ws, "Plantilla");

            const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

            // Sanitizar nombre de archivo para cabecera HTTP Content-Disposition (evita ERR_INVALID_CHAR por guiones largos Unicode '–', %, $, comillas, saltos de línea, etc.)
            const rawName = String(indicador.nombre || `Indicador_${id}`).replace(/[\r\n\t]+/g, ' ').trim();
            const safeAsciiBase = rawName
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[–—]/g, '-')
                .replace(/[^a-zA-Z0-9_-]+/g, '_')
                .replace(/_+/g, '_')
                .replace(/^_|_$/g, '') || `Indicador_${id}`;
            const asciiFilename = `Plantilla_${safeAsciiBase.slice(0, 100)}.xlsx`;
            const utf8Filename = `Plantilla_${rawName.replace(/[\\/:*?"<>|]+/g, '_').replace(/\s+/g, '_').slice(0, 100)}.xlsx`;

            res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
            res.setHeader(
                'Content-Disposition',
                `attachment; filename="${asciiFilename}"; filename*=UTF-8''${encodeURIComponent(utf8Filename)}`
            );
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.send(buffer);

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: true, message: 'Error al generar plantilla' });
        }
    }

    // Upload Data (Manual or File)
    static async cargarDatos(req, res) {
        try {
            const { id } = req.params;
            await IndicadoresController.checkMutationPermission(req, id);

            if (req.file) {
                // Bulk Upload Logic
                return IndicadoresController.procesarArchivo(req, res, id);
            } else {
                // Manual Entry Logic
                return IndicadoresController.procesarManual(req, res, id);
            }
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: true, message: error.message });
        }
    }

    static async procesarManual(req, res, idIndicador) {
        const { id_municipio, anio, numero, descripcion, valores } = req.body;
        // valores: array of { id_variable, valor }

        if (!id_municipio || !anio) {
            return res.status(400).json({ message: 'Municipio y Año son obligatorios' });
        }

        try {
            // Validation: Allowed Periodicity
            const indicador = await IndicadoresModel.getIndicadorById(idIndicador);

            if (!indicador) {
                return res.status(404).json({ message: 'Indicador no encontrado' });
            }

            const tipo = indicador.periodicidad;
            if (!tipo) return res.status(400).json({ message: 'Indicador sin periodicidad definida' });

            // Sub-period validation
            if (tipo !== 'anual' && !numero) {
                return res.status(400).json({ message: `Para periodicidad ${tipo} se requiere especificar el periodo (número)` });
            }

            const variables = await VariablesModel.getVariablesByIndicador(idIndicador);
            const varMap = new Map(variables.map(v => [String(v.id_variable), v]));

            // Validar y limpiar valores antes de crear el registro
            const cleanedValues = [];
            if (valores && Array.isArray(valores)) {
                for (const v of valores) {
                    const varDef = varMap.get(String(v.id_variable));
                    if (!varDef) continue;

                    if (varDef.tipo === 'numero') {
                        const parsedNum = parseNumericCell(v.valor, null);
                        if (parsedNum.empty) continue;
                        if (!parsedNum.valid) {
                            return res.status(400).json({
                                message: `El valor '${v.valor}' para la variable '${varDef.nombre}' no es numérico válido.`
                            });
                        }
                        cleanedValues.push({
                            id_variable: varDef.id_variable,
                            valor: String(parsedNum.value)
                        });
                    } else {
                        const strVal = v.valor !== undefined && v.valor !== null ? String(v.valor).trim() : '';
                        if (strVal !== '') {
                            cleanedValues.push({
                                id_variable: varDef.id_variable,
                                valor: strVal
                            });
                        }
                    }
                }
            }

            // Normalizar numero a null si es un string vacío para evitar duplicar periodos anuales
            const numValidado = (numero === '' || numero === undefined) ? null : numero;

            // Find or Create Period
            const idPeriodo = await PeriodosModel.findOrCreate(tipo, anio, numValidado);

            const idRegistro = await RegistrosDAO.create({
                id_indicador: idIndicador,
                id_municipio,
                id_periodo: idPeriodo,
                descripcion
            });

            if (cleanedValues.length > 0) {
                const valuesToInsert = cleanedValues.map(v => ({
                    id_registro: idRegistro,
                    id_variable: v.id_variable,
                    valor: v.valor
                }));
                await ValoresDAO.createBatch(valuesToInsert);
            }

            res.status(201).json({ message: 'Registro creado exitosamente', id: idRegistro });
        } catch (error) {
            console.error(error);
            if (error.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ message: 'Ya existe un registro para este municipio y periodo.' });
            }
            res.status(500).json({ message: 'Error al procesar registro', error: error.message });
        }
    }

    static async procesarArchivo(req, res, idIndicador) {
        try {
            const buffer = req.file.buffer;
            const wb = xlsx.read(buffer, { type: 'buffer' });
            const sheetName = wb.SheetNames[0];
            const sheet = wb.Sheets[sheetName];
            const rawData = xlsx.utils.sheet_to_json(sheet, { raw: true, defval: '' });
            const fmtData = xlsx.utils.sheet_to_json(sheet, { raw: false, defval: '' });

            if (rawData.length === 0) return res.status(400).json({ message: 'El archivo está vacío' });

            const indicador = await IndicadoresModel.getIndicadorById(idIndicador);
            if (!indicador) return res.status(404).json({ message: 'Indicador no encontrado' });

            const variables = await VariablesModel.getVariablesByIndicador(idIndicador);
            const mapMunicipios = await RegistrosDAO.getAllMunicipiosMap();
            // Alias DANE oficial El Carmen (54245) <-> código histórico en BD (54254)
            if (mapMunicipios.has('54254') && !mapMunicipios.has('54245')) {
                mapMunicipios.set('54245', mapMunicipios.get('54254'));
            } else if (mapMunicipios.has('54245') && !mapMunicipios.has('54254')) {
                mapMunicipios.set('54254', mapMunicipios.get('54245'));
            }

            // Construir mapa de encabezados reales de la hoja para cruce exacto o normalizado (tolerante a espacios, %, $, saltos de línea)
            const sheetHeaders = Object.keys(rawData[0] || {});
            const resolveHeaderKey = (targetName, fallbackAliases = []) => {
                if (sheetHeaders.includes(targetName)) return targetName;
                const normTarget = normalizeColKey(targetName);
                const foundNorm = sheetHeaders.find(h => normalizeColKey(h) === normTarget);
                if (foundNorm) return foundNorm;
                const accentlessTarget = stripAccents(targetName);
                const foundAccentless = sheetHeaders.find(h => stripAccents(h) === accentlessTarget);
                if (foundAccentless) return foundAccentless;
                for (const alias of fallbackAliases) {
                    const foundAlias = sheetHeaders.find(h => stripAccents(h) === stripAccents(alias));
                    if (foundAlias) return foundAlias;
                }
                return targetName;
            };

            const colMunicipio = resolveHeaderKey('Codigo Municipio', ['Código Municipio', 'Cod Municipio', 'codigo_municipio']);
            const colPeriodo = resolveHeaderKey('Periodo', ['Período', 'Año', 'Anio']);
            const colDescripcion = resolveHeaderKey('Descripcion', ['Descripción', 'Observaciones']);
            const varColMap = new Map();
            variables.forEach(v => {
                varColMap.set(v.id_variable, resolveHeaderKey(v.nombre));
            });

            const recordsToCreate = [];
            const errors = []; // Array of strings
            const periodCache = new Map();

            const tipoPeriodo = indicador.periodicidad;

            for (let i = 0; i < rawData.length; i++) {
                const row = rawData[i];
                const fmtRow = fmtData[i] || {};
                const rowNum = i + 2; // Excel row number (1-based + header)

                // Ignorar filas completamente vacías al final del Excel
                const isCompletelyEmpty = Object.values(row).every(v => v === undefined || v === null || String(v).trim() === '');
                if (isCompletelyEmpty) continue;

                const codigoMuniRaw = row[colMunicipio];
                const codigoMuni = String(codigoMuniRaw ?? '').trim().replace(/\.0+$/, '');
                const periodoStr = String(row[colPeriodo] ?? '').trim().replace(/\.0+$/, '');

                // 1. Validate Municipio
                const idMunicipio = mapMunicipios.get(codigoMuni);
                if (!idMunicipio) {
                    errors.push(`Fila ${rowNum}: Código de municipio '${codigoMuniRaw}' no válido.`);
                    continue;
                }

                // 2. Validate/Parse Periodo
                let anio, numero = null;
                let parsed = false;

                try {
                    if (tipoPeriodo === 'anual') {
                        // Acepta YYYY y sufijos preliminares/proyectados comunes (ej. 2024p, 2025pr, 2025e)
                        const match = periodoStr.match(/^(\d{4})\s*(?:p|pr|e|proy\.?)?$/i);
                        if (match) {
                            anio = parseInt(match[1], 10);
                            parsed = true;
                        }
                    } else if (tipoPeriodo === 'semestral') {
                        // Format: YYYY-S1 or YYYY-S2
                        const match = periodoStr.match(/^(\d{4})\s*-\s*S([1-2])$/i);
                        if (match) {
                            anio = parseInt(match[1], 10);
                            numero = parseInt(match[2], 10);
                            parsed = true;
                        }
                    } else if (tipoPeriodo === 'trimestral') {
                        // Format: YYYY-T1 ... YYYY-T4
                        const match = periodoStr.match(/^(\d{4})\s*-\s*T([1-4])$/i);
                        if (match) {
                            anio = parseInt(match[1], 10);
                            numero = parseInt(match[2], 10);
                            parsed = true;
                        }
                    } else if (tipoPeriodo === 'mensual') {
                        // Format: YYYY-MM (e.g. 2022-01)
                        const match = periodoStr.match(/^(\d{4})\s*-\s*(\d{1,2})$/);
                        if (match) {
                            anio = parseInt(match[1], 10);
                            numero = parseInt(match[2], 10);
                            if (numero >= 1 && numero <= 12) parsed = true;
                        }
                    } else if (tipoPeriodo === 'salud') {
                        // Format: YYYY-MM (e.g. 2026-13)
                        const match = periodoStr.match(/^(\d{4})\s*-\s*(\d{1,2})$/);
                        if (match) {
                            anio = parseInt(match[1], 10);
                            numero = parseInt(match[2], 10);
                            if (numero >= 1 && numero <= 13) parsed = true;
                        }
                    }
                } catch (e) {
                    // Ignore parse error, handled by !parsed
                }

                if (!parsed) {
                    errors.push(`Fila ${rowNum}: Formato de periodo '${periodoStr}' inválido para periodicidad ${tipoPeriodo}.`);
                    continue;
                }

                // 3. Validar y sanitizar valores de variables (soportando %, $, comas decimales, espacios y '-')
                const rowCleanedValues = [];
                let rowHasError = false;

                for (const variable of variables) {
                    const colKey = varColMap.get(variable.id_variable);
                    const rawVal = row[colKey];
                    const fmtVal = fmtRow[colKey];

                    if (variable.tipo === 'numero') {
                        const parsedNum = parseNumericCell(rawVal, fmtVal);
                        if (parsedNum.empty) continue;
                        if (!parsedNum.valid) {
                            errors.push(`Fila ${rowNum}: El valor '${rawVal}' para la variable '${variable.nombre}' no es numérico.`);
                            rowHasError = true;
                        } else {
                            rowCleanedValues.push({
                                id_variable: variable.id_variable,
                                valor: String(parsedNum.value)
                            });
                        }
                    } else {
                        const strVal = rawVal !== undefined && rawVal !== null ? String(rawVal).trim() : '';
                        if (strVal !== '' && strVal !== '-') {
                            rowCleanedValues.push({
                                id_variable: variable.id_variable,
                                valor: strVal
                            });
                        }
                    }
                }

                if (rowHasError) continue;

                // 4. Find or Create Period (con caché en memoria para mayor velocidad)
                const cacheKey = `${tipoPeriodo}:${anio}:${numero ?? 'null'}`;
                let idPeriodo = periodCache.get(cacheKey);
                if (!idPeriodo) {
                    idPeriodo = await PeriodosModel.findOrCreate(tipoPeriodo, anio, numero);
                    periodCache.set(cacheKey, idPeriodo);
                }

                recordsToCreate.push({
                    id_indicador: idIndicador,
                    id_municipio: idMunicipio,
                    id_periodo: idPeriodo,
                    descripcion: String(row[colDescripcion] || '').trim() || 'Carga Masiva',
                    cleanedValues: rowCleanedValues
                });
            }

            // SI EXISTE ALGÚN ERROR en cualquiera de las filas, abortar completamente para evitar duplicaciones de datos al reintentar
            if (errors.length > 0) {
                const logContent = errors.join('\n');
                return res.status(400).json({
                    message: `No se pudo procesar el archivo. Se encontraron ${errors.length} fila(s) con errores. No se cargó ningún registro para evitar duplicaciones. Descarga el reporte, corrige las filas señaladas en tu Excel y vuelve a cargarlo completo.`,
                    log: logContent
                });
            }

            if (recordsToCreate.length === 0) {
                return res.status(400).json({
                    message: 'El archivo no contiene filas válidas para procesar.'
                });
            }

            // Insert Valid Records
            const createdRecords = await RegistrosDAO.createBatch(recordsToCreate);

            // Prepare Values
            const valuesToCreate = [];
            createdRecords.forEach(rec => {
                (rec.cleanedValues || []).forEach(cv => {
                    valuesToCreate.push({
                        id_registro: rec.id_registro,
                        id_variable: cv.id_variable,
                        valor: cv.valor
                    });
                });
            });

            await ValoresDAO.createBatch(valuesToCreate);

            res.json({ message: `Carga exitosa. ${createdRecords.length} registros creados.` });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error procesando archivo', error: error.message });
        }
    }

    // --- Indicadores ---
    static async listarIndicadores(req, res) {
        try {
            let { q, active, page, limit, id_secretaria, tipo_indicador } = req.query;
            if (req.user && parseInt(req.user.role) !== 1 && parseInt(req.user.rol_id) !== 1 && req.user.id_secretaria) {
                id_secretaria = req.user.id_secretaria;
            }
            const result = await IndicadoresModel.getAllIndicadores({ q, active, page, limit, id_secretaria, tipo_indicador });
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: true, message: error.message });
        }
    }

    static async crearIndicador(req, res) {
        try {
            await IndicadoresController.checkMutationPermission(req);
            if (req.user && (parseInt(req.user.role) !== 1 && parseInt(req.user.rol_id) !== 1) && req.user.id_secretaria) {
                req.body.id_secretaria = req.user.id_secretaria;
            }
            const id = await IndicadoresModel.createIndicador(req.body);
            res.status(201).json({ message: 'Indicador creado', id });
        } catch (error) {
            res.status(400).json({ error: true, message: error.message });
        }
    }

    static async actualizarIndicador(req, res) {
        try {
            const { id } = req.params;
            await IndicadoresController.checkMutationPermission(req, id);
            await IndicadoresModel.updateIndicador(id, req.body);
            res.json({ message: 'Indicador actualizado' });
        } catch (error) {
            res.status(400).json({ error: true, message: error.message });
        }
    }

    static async eliminarIndicador(req, res) {
        try {
            const { id } = req.params;
            await IndicadoresController.checkMutationPermission(req, id);
            await IndicadoresModel.deleteIndicador(id);
            res.json({ message: 'Indicador y todos sus datos asociados fueron eliminados' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: true, message: 'Error al eliminar el indicador', details: error.message });
        }
    }

    static async obtenerIndicador(req, res) {
        try {
            const { id } = req.params;
            const indicador = await IndicadoresModel.getIndicadorById(id);
            if (!indicador) return res.status(404).json({ error: true, message: 'Indicador no encontrado' });
            res.json(indicador);
        } catch (error) {
            res.status(500).json({ error: true, message: error.message });
        }
    }

    // --- Variables ---
    static async listarVariables(req, res) {
        try {
            const { id } = req.params;
            const variables = await VariablesModel.getVariablesByIndicador(id);
            res.json(variables);
        } catch (error) {
            res.status(500).json({ error: true, message: error.message });
        }
    }

    static async crearVariable(req, res) {
        try {
            const { id } = req.params; // id_indicador
            await IndicadoresController.checkMutationPermission(req, id);
            const variableId = await VariablesModel.createVariable({ ...req.body, id_indicador: id });
            res.status(201).json({ message: 'Variable creada', id: variableId });
        } catch (error) {
            res.status(400).json({ error: true, message: error.message });
        }
    }

    static async actualizarVariable(req, res) {
        try {
            const { id } = req.params;
            const variable = await VariablesModel.getVariableById(id);
            if (variable) await IndicadoresController.checkMutationPermission(req, variable.id_indicador);
            else await IndicadoresController.checkMutationPermission(req);
            await VariablesModel.updateVariable(id, req.body);
            res.json({ message: 'Variable actualizada' });
        } catch (error) {
            res.status(400).json({ error: true, message: error.message });
        }
    }

    static async eliminarVariable(req, res) {
        try {
            const { id } = req.params;
            const variable = await VariablesModel.getVariableById(id);
            if (variable) await IndicadoresController.checkMutationPermission(req, variable.id_indicador);
            else await IndicadoresController.checkMutationPermission(req);
            await VariablesModel.deleteVariable(id);
            res.json({ message: 'Variable eliminada' });
        } catch (error) {
            res.status(400).json({ error: true, message: error.message });
        }
    }

    static async reordenarVariables(req, res) {
        try {
            await IndicadoresController.checkMutationPermission(req);
            const variables = req.body;
            await VariablesModel.reorderVariables(variables);
            res.json({ message: 'Variables reordenadas' });
        } catch (error) {
            res.status(400).json({ error: true, message: error.message });
        }
    }

    // --- Configuración Visualización ---
    static async obtenerConfiguracion(req, res) {
        try {
            const { id } = req.params; // id_indicador
            const config = await GraficosModel.getConfigByIndicador(id);
            res.json(config || {}); // Return empty obj if not found
        } catch (error) {
            res.status(500).json({ error: true, message: error.message });
        }
    }

    static async guardarConfiguracion(req, res) {
        try {
            const { id } = req.params; // id_indicador
            await IndicadoresController.checkMutationPermission(req, id);
            await GraficosModel.updateConfigByIndicador(id, req.body);
            res.json({ message: 'Configuración guardada' });
        } catch (error) {
            res.status(400).json({ error: true, message: error.message });
        }
    }

    // --- Registros / Carga de Datos ---


    static async obtenerDatos(req, res) {
        try {
            const { id } = req.params; // id_indicador
            const { id_periodo } = req.query; // Filter by period optional now

            const registros = await RegistrosModel.getRegistros(id, id_periodo);
            res.json(registros);
        } catch (error) {
            res.status(500).json({ error: true, message: error.message });
        }
    }

    static async eliminarRegistro(req, res) {
        try {
            const { idRegistro } = req.params;
            const registro = await RegistrosDAO.getById(idRegistro);
            if (registro) await IndicadoresController.checkMutationPermission(req, registro.id_indicador);
            else await IndicadoresController.checkMutationPermission(req);
            const deleted = await RegistrosDAO.delete(idRegistro);
            if (deleted === 0) return res.status(404).json({ message: 'Registro no encontrado' });
            res.json({ message: 'Registro eliminado correctamente' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: true, message: 'Error al eliminar registro' });
        }
    }

    static async eliminarTodosRegistros(req, res) {
        try {
            const { id } = req.params; // id_indicador
            await IndicadoresController.checkMutationPermission(req, id);
            const deleted = await RegistrosDAO.deleteByIndicador(id);
            res.json({ message: `Se eliminaron ${deleted} registros correctamente`, deleted });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: true, message: 'Error al eliminar todos los registros del indicador' });
        }
    }

    // --- Periodos ---
    static async listarPeriodos(req, res) {
        try {
            const periodos = await PeriodosModel.getAllPeriodos();
            res.json(periodos);
        } catch (error) {
            res.status(500).json({ error: true, message: error.message });
        }
    }

    static async listarPeriodosIndicador(req, res) {
        try {
            const { id } = req.params;
            const periodos = await RegistrosDAO.getAvailablePeriods(id);
            res.json(periodos);
        } catch (error) {
            res.status(500).json({ error: true, message: error.message });
        }
    }

    // --- Dashboard ---
    static async obtenerDatosDashboard(req, res) {
        try {
            const { id } = req.params; // id_indicador
            const { 
                id_periodo, 
                active, 
                id_municipio, 
                id_variable, 
                dimension_valor,
                dimension_valores,
                agrupar_municipios, 
                agrupar_periodos, 
                agrupar_variables,
                include_meta
            } = req.query; // Filters

            // 1. Validate Indicator
            const indicador = await IndicadoresModel.getIndicadorById(id);
            if (!indicador) return res.status(404).json({ message: 'Indicador no encontrado' });

            const dashboardData = await IndicadoresModel.getDashboardData(id, { 
                id_periodo, 
                active, 
                id_municipio, 
                id_variable,
                dimension_valor,
                dimension_valores,
                agrupar_municipios,
                agrupar_periodos,
                agrupar_variables,
                include_meta
            });

            res.json(dashboardData);

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: true, message: error.message });
        }
    }
}

module.exports = IndicadoresController;
