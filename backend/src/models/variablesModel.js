const VariablesDAO = require('../daos/variablesDao');

class VariablesModel {
    static async getVariablesByIndicador(idIndicador) {
        if (!idIndicador) throw new Error('ID de indicadior es requerido');
        return await VariablesDAO.getByIndicador(idIndicador);
    }

    static async getVariableById(id) {
        if (!id) throw new Error('ID es requerido');
        return await VariablesDAO.getById(id);
    }

    static sanitizeData(data = {}) {
        const clean = { ...data };
        if (typeof clean.nombre === 'string') {
            clean.nombre = clean.nombre.replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim();
        }
        if (typeof clean.unidad === 'string') {
            clean.unidad = clean.unidad.replace(/[\r\n\t]+/g, ' ').trim();
        }
        return clean;
    }

    static async createVariable(data) {
        const clean = VariablesModel.sanitizeData(data);
        if (!clean.id_indicador) throw new Error('El ID del indicador es obligatorio');
        if (!clean.nombre) throw new Error('El nombre de la variable es obligatorio');
        if (!clean.tipo) throw new Error('El tipo de variable es obligatorio');

        return await VariablesDAO.create(clean);
    }

    static async updateVariable(id, data) {
        if (!id) throw new Error('ID es requerido');
        const clean = VariablesModel.sanitizeData(data);
        return await VariablesDAO.update(id, clean);
    }

    static async deleteVariable(id) {
        if (!id) throw new Error('ID es requerido');
        return await VariablesDAO.delete(id);
    }

    static async reorderVariables(variables) {
        if (!variables || !Array.isArray(variables)) throw new Error('Variables array is required');
        return await VariablesDAO.updateReorder(variables);
    }
}

module.exports = VariablesModel;
