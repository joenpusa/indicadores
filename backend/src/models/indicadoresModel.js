const IndicadoresDAO = require('../daos/indicadoresDao');

class IndicadoresModel {
    static async getAllIndicadores(filters) {
        return await IndicadoresDAO.getAll(filters);
    }

    static sanitizeData(data = {}) {
        const clean = { ...data };
        if (typeof clean.nombre === 'string') {
            clean.nombre = clean.nombre.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
        }
        if (typeof clean.unidad_base === 'string') {
            clean.unidad_base = clean.unidad_base.replace(/[\r\n\t]+/g, ' ').trim();
        }
        if (typeof clean.descripcion === 'string') {
            clean.descripcion = clean.descripcion.trim();
        }
        return clean;
    }

    static async createIndicador(data) {
        const clean = IndicadoresModel.sanitizeData(data);
        if (!clean.nombre) throw new Error('El nombre del indicador es obligatorio');
        if (!clean.id_secretaria) throw new Error('La secretaría es obligatoria');
        if (!clean.periodicidad) throw new Error('La periodicidad es obligatoria');
        if (!clean.tipo_indicador) throw new Error('El tipo de indicador es obligatorio');

        return await IndicadoresDAO.create(clean);
    }

    static async updateIndicador(id, data) {
        if (!id) throw new Error('ID es requerido');
        const clean = IndicadoresModel.sanitizeData(data);
        return await IndicadoresDAO.update(id, clean);
    }

    static async getIndicadorById(id) {
        if (!id) throw new Error('ID es requerido');
        return await IndicadoresDAO.getById(id);
    }

    static async deleteIndicador(id) {
        if (!id) throw new Error('ID es requerido');
        return await IndicadoresDAO.deleteCompleto(id);
    }

    static async getDashboardData(idIndicador, filters) {
        if (!idIndicador) throw new Error('ID de indicador es requerido');
        return await IndicadoresDAO.getDashboardData(idIndicador, filters);
    }
}

module.exports = IndicadoresModel;
