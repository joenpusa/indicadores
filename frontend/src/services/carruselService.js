import api from './api';

const getBackendOrigin = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
    return apiUrl.replace(/\/api\/?$/, '');
};

export const resolveCarouselImageUrl = (imagenUrl) => {
    if (!imagenUrl) return '';
    if (
        imagenUrl.startsWith('http://') ||
        imagenUrl.startsWith('https://') ||
        imagenUrl.startsWith('blob:') ||
        imagenUrl.startsWith('data:')
    ) {
        return imagenUrl;
    }
    if (imagenUrl.startsWith('/uploads/')) {
        return `${getBackendOrigin()}${imagenUrl}`;
    }
    return imagenUrl;
};

const getPublicSlides = async () => {
    const response = await api.get('/carrusel/public');
    return response.data;
};

const getAllAdmin = async () => {
    const response = await api.get('/carrusel');
    return response.data;
};

const create = async (payload) => {
    const isFormData = payload instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const response = await api.post('/carrusel', payload, config);
    return response.data;
};

const update = async (id, payload) => {
    const isFormData = payload instanceof FormData;
    const config = isFormData ? { headers: { 'Content-Type': 'multipart/form-data' } } : {};
    const response = await api.put(`/carrusel/${id}`, payload, config);
    return response.data;
};

const toggleStatus = async (id, es_activo) => {
    const response = await api.patch(`/carrusel/${id}/estado`, { es_activo });
    return response.data;
};

const reorder = async (items) => {
    const response = await api.put('/carrusel/reorder', items);
    return response.data;
};

const remove = async (id) => {
    const response = await api.delete(`/carrusel/${id}`);
    return response.data;
};

const carruselService = {
    resolveCarouselImageUrl,
    getPublicSlides,
    getAllAdmin,
    create,
    update,
    toggleStatus,
    reorder,
    remove
};

export default carruselService;
