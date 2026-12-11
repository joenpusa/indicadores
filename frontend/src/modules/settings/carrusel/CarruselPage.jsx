import React, { useState, useEffect, useMemo } from 'react';
import {
    Button, Card, Row, Col, Modal, Form, Badge, Spinner, Alert, ButtonGroup
} from 'react-bootstrap';
import {
    FaPlus, FaEdit, FaTrash, FaArrowUp, FaArrowDown, FaImages,
    FaExternalLinkAlt, FaEye, FaEyeSlash, FaUpload, FaLink
} from 'react-icons/fa';
import carruselService, { resolveCarouselImageUrl } from '@/services/carruselService';
import { useToast } from '@/context/ToastContext';
import { useConfirm } from '@/context/ConfirmContext';

const INITIAL_FORM = {
    titulo: '',
    subtitulo: '',
    imagen_url: '',
    enlace_url: '',
    texto_boton: '',
    orden: 1,
    es_activo: true
};

const QUICK_LINK_OPTIONS = [
    { label: 'Sin botón de enlace', url: '', btn: '' },
    { label: 'Indicadores de Disponibilidad', url: '/indicadores/tipo/Disponibilidad', btn: 'Explorar Disponibilidad' },
    { label: 'Indicadores de Adecuación', url: '/indicadores/tipo/Adecuación', btn: 'Ver Adecuación' },
    { label: 'Indicadores de Accesibilidad', url: '/indicadores/tipo/Accesibilidad', btn: 'Ver Accesibilidad' },
    { label: 'Indicadores de Sostenibilidad', url: '/indicadores/tipo/Sostenibilidad', btn: 'Consultar Sostenibilidad' }
];

const CarruselPage = () => {
    const [slides, setSlides] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editingSlide, setEditingSlide] = useState(null);
    const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreview, setFilePreview] = useState('');
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [formError, setFormError] = useState('');

    const { success, error: showError } = useToast();
    const { confirm } = useConfirm();

    const fetchSlides = async () => {
        setLoading(true);
        try {
            const data = await carruselService.getAllAdmin();
            setSlides(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error cargando carrusel:', err);
            showError('No fue posible cargar las imágenes del carrusel.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSlides();
    }, []);

    // Liberar ObjectURL temporal al cambiar vista previa
    useEffect(() => {
        return () => {
            if (filePreview && filePreview.startsWith('blob:')) {
                URL.revokeObjectURL(filePreview);
            }
        };
    }, [filePreview]);

    const activeCount = useMemo(() => slides.filter(s => s.es_activo === 1).length, [slides]);

    const handleOpenCreate = () => {
        setEditingSlide(null);
        setImageMode('upload');
        setSelectedFile(null);
        setFilePreview('');
        setFormData({
            ...INITIAL_FORM,
            orden: slides.length + 1
        });
        setFormError('');
        setShowModal(true);
    };

    const handleOpenEdit = (slide) => {
        setEditingSlide(slide);
        setImageMode('upload');
        setSelectedFile(null);
        setFilePreview(resolveCarouselImageUrl(slide.imagen_url));
        setFormData({
            titulo: slide.titulo || '',
            subtitulo: slide.subtitulo || '',
            imagen_url: slide.imagen_url || '',
            enlace_url: slide.enlace_url || '',
            texto_boton: slide.texto_boton || '',
            orden: slide.orden || 1,
            es_activo: slide.es_activo === 1
        });
        setFormError('');
        setShowModal(true);
    };

    const handleCloseModal = () => {
        if (saving) return;
        setShowModal(false);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 8 * 1024 * 1024) {
            setFormError('La imagen supera el tamaño máximo permitido de 8 MB.');
            return;
        }
        setFormError('');
        setSelectedFile(file);
        const objectUrl = URL.createObjectURL(file);
        setFilePreview(objectUrl);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        if (!formData.titulo.trim()) {
            setFormError('El título principal de la imagen es obligatorio.');
            return;
        }

        if (!editingSlide && imageMode === 'upload' && !selectedFile) {
            setFormError('Seleccione un archivo de imagen para subir.');
            return;
        }

        if (imageMode === 'url' && !formData.imagen_url.trim()) {
            setFormError('Ingrese una URL o ruta de imagen válida.');
            return;
        }

        setSaving(true);
        try {
            const payload = new FormData();
            payload.append('titulo', formData.titulo.trim());
            payload.append('subtitulo', formData.subtitulo.trim());
            payload.append('enlace_url', formData.enlace_url.trim());
            payload.append('texto_boton', formData.texto_boton.trim());
            payload.append('orden', String(formData.orden || 1));
            payload.append('es_activo', formData.es_activo ? '1' : '0');

            if (imageMode === 'upload' && selectedFile) {
                payload.append('imagen', selectedFile);
            } else if (imageMode === 'url' && formData.imagen_url.trim()) {
                payload.append('imagen_url', formData.imagen_url.trim());
            }

            if (editingSlide) {
                await carruselService.update(editingSlide.id_carrusel, payload);
                success('Diapositiva actualizada correctamente.');
            } else {
                await carruselService.create(payload);
                success('Nueva imagen agregada al carrusel inicial.');
            }

            setShowModal(false);
            fetchSlides();
        } catch (err) {
            console.error(err);
            setFormError(err.response?.data?.message || 'Ocurrió un error al guardar la diapositiva.');
        } finally {
            setSaving(false);
        }
    };

    const handleToggleActive = async (slide) => {
        const nextState = slide.es_activo === 1 ? 0 : 1;
        try {
            await carruselService.toggleStatus(slide.id_carrusel, nextState);
            setSlides(prev =>
                prev.map(s => (s.id_carrusel === slide.id_carrusel ? { ...s, es_activo: nextState } : s))
            );
            success(nextState === 1 ? 'Imagen visible en el portal público.' : 'Imagen ocultada del portal público.');
        } catch (err) {
            console.error(err);
            showError('No se pudo actualizar la visibilidad de la imagen.');
        }
    };

    const handleMove = async (index, direction) => {
        const targetIdx = direction === 'up' ? index - 1 : index + 1;
        if (targetIdx < 0 || targetIdx >= slides.length) return;

        const reordered = [...slides];
        const temp = reordered[index];
        reordered[index] = reordered[targetIdx];
        reordered[targetIdx] = temp;

        const withNewOrder = reordered.map((item, idx) => ({
            ...item,
            orden: idx + 1
        }));
        setSlides(withNewOrder);

        try {
            await carruselService.reorder(
                withNewOrder.map(s => ({ id_carrusel: s.id_carrusel, orden: s.orden }))
            );
            success('Orden del carrusel actualizado.');
        } catch (err) {
            console.error(err);
            showError('Error al guardar el nuevo orden.');
            fetchSlides();
        }
    };

    const handleDelete = async (slide) => {
        const isConfirmed = await confirm({
            title: 'Eliminar Imagen del Carrusel',
            message: `¿Está seguro de eliminar permanentemente la diapositiva "${slide.titulo}" del carrusel inicial?`,
            confirmText: 'Eliminar',
            variant: 'danger'
        });

        if (!isConfirmed) return;

        try {
            await carruselService.remove(slide.id_carrusel);
            success('Imagen eliminada del carrusel.');
            fetchSlides();
        } catch (err) {
            console.error(err);
            showError('No se pudo eliminar la imagen del carrusel.');
        }
    };

    const currentPreviewSrc = imageMode === 'upload'
        ? (filePreview || (editingSlide ? resolveCarouselImageUrl(editingSlide.imagen_url) : ''))
        : resolveCarouselImageUrl(formData.imagen_url);

    return (
        <div className="container-fluid fade-in-up">
            {/* Encabezado */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h2 className="fw-bold mb-1 d-flex align-items-center gap-2 text-dark">
                        <FaImages className="text-gov-primary" /> Gestión del Carrusel Inicial
                    </h2>
                    <p className="text-muted mb-0 small">
                        Administre dinámicamente los banners, mensajes institucionales y enlaces destacados de la página pública principal.
                    </p>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <Button
                        as="a"
                        href="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="outline-secondary"
                        className="d-flex align-items-center gap-2"
                    >
                        <FaExternalLinkAlt size={13} /> Ver Portal Público
                    </Button>
                    <Button variant="primary" onClick={handleOpenCreate} className="d-flex align-items-center gap-2 shadow-sm">
                        <FaPlus size={13} /> Agregar Imagen
                    </Button>
                </div>
            </div>

            {/* Resumen rápido */}
            <Card className="border-0 shadow-sm rounded-4 mb-4 bg-white">
                <Card.Body className="py-3 px-4 d-flex flex-wrap align-items-center justify-content-between gap-3">
                    <div className="d-flex align-items-center gap-3 flex-wrap">
                        <Badge bg="primary" className="px-3 py-2 rounded-pill fw-semibold">
                            Total diapositivas: {slides.length}
                        </Badge>
                        <Badge bg="success" className="px-3 py-2 rounded-pill fw-semibold">
                            Visibles en inicio: {activeCount}
                        </Badge>
                        {slides.length - activeCount > 0 && (
                            <Badge bg="secondary" className="px-3 py-2 rounded-pill fw-semibold">
                                Ocultas: {slides.length - activeCount}
                            </Badge>
                        )}
                    </div>
                    <small className="text-muted">
                        Resolución recomendada para banners horizontales: <strong>1600 × 600 px</strong> (JPG, PNG o WEBP, máx. 8 MB).
                    </small>
                </Card.Body>
            </Card>

            {/* Listado visual */}
            {loading ? (
                <div className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                    <p className="text-muted small mt-2">Cargando diapositivas...</p>
                </div>
            ) : slides.length === 0 ? (
                <Card className="border-0 shadow-sm rounded-4 text-center py-5 bg-white">
                    <Card.Body className="py-4">
                        <FaImages size={48} className="text-muted opacity-50 mb-3" />
                        <h5 className="fw-bold text-dark">No hay imágenes configuradas en el carrusel</h5>
                        <p className="text-muted small mb-3">
                            Agregue la primera imagen para mostrarla en la portada del portal público de indicadores.
                        </p>
                        <Button variant="primary" onClick={handleOpenCreate}>
                            <FaPlus className="me-2" /> Agregar Primera Imagen
                        </Button>
                    </Card.Body>
                </Card>
            ) : (
                <Row className="g-4">
                    {slides.map((slide, idx) => {
                        const imgSrc = resolveCarouselImageUrl(slide.imagen_url);
                        const isActive = slide.es_activo === 1;
                        return (
                            <Col xs={12} md={6} xl={4} key={slide.id_carrusel}>
                                <Card className={`h-100 border-0 shadow-sm rounded-4 overflow-hidden hover-lift ${!isActive ? 'opacity-75' : ''}`}>
                                    {/* Miniatura tipo Hero */}
                                    <div
                                        className="position-relative bg-dark"
                                        style={{ height: '200px', overflow: 'hidden' }}
                                    >
                                        <img
                                            src={imgSrc}
                                            alt={slide.titulo}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                opacity: isActive ? 0.72 : 0.4
                                            }}
                                        />
                                        <div
                                            className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-between p-3"
                                            style={{
                                                background: 'linear-gradient(180deg, rgba(7,25,48,0.55) 0%, rgba(7,25,48,0.82) 100%)'
                                            }}
                                        >
                                            <div className="d-flex justify-content-between align-items-center">
                                                <Badge bg="light" text="dark" className="fw-bold shadow-sm px-2 py-1">
                                                    Orden #{idx + 1}
                                                </Badge>
                                                <Badge bg={isActive ? 'success' : 'secondary'} className="d-flex align-items-center gap-1 px-2 py-1">
                                                    {isActive ? <><FaEye size={11} /> Visible</> : <><FaEyeSlash size={11} /> Oculta</>}
                                                </Badge>
                                            </div>

                                            <div className="text-white">
                                                <h5 className="fw-bold mb-1 text-truncate" title={slide.titulo}>
                                                    {slide.titulo}
                                                </h5>
                                                {slide.subtitulo && (
                                                    <p
                                                        className="small text-white-50 mb-0"
                                                        style={{
                                                            display: '-webkit-box',
                                                            WebkitLineClamp: 2,
                                                            WebkitBoxOrient: 'vertical',
                                                            overflow: 'hidden'
                                                        }}
                                                    >
                                                        {slide.subtitulo}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <Card.Body className="p-3 d-flex flex-column justify-content-between bg-white">
                                        <div className="mb-3">
                                            {slide.enlace_url ? (
                                                <div className="small text-muted d-flex align-items-center gap-1 text-truncate">
                                                    <FaLink size={11} className="text-primary flex-shrink-0" />
                                                    <span className="text-truncate">
                                                        Botón: <strong>{slide.texto_boton || 'Explorar'}</strong> ({slide.enlace_url})
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="small text-muted fst-italic">
                                                    Banner informativo sin botón de redirección
                                                </div>
                                            )}
                                        </div>

                                        <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                                            <div className="d-flex align-items-center gap-2">
                                                <ButtonGroup size="sm">
                                                    <Button
                                                        variant="outline-secondary"
                                                        disabled={idx === 0}
                                                        onClick={() => handleMove(idx, 'up')}
                                                        title="Mover antes"
                                                    >
                                                        <FaArrowUp size={11} />
                                                    </Button>
                                                    <Button
                                                        variant="outline-secondary"
                                                        disabled={idx === slides.length - 1}
                                                        onClick={() => handleMove(idx, 'down')}
                                                        title="Mover después"
                                                    >
                                                        <FaArrowDown size={11} />
                                                    </Button>
                                                </ButtonGroup>

                                                <Form.Check
                                                    type="switch"
                                                    id={`sw-slide-${slide.id_carrusel}`}
                                                    checked={isActive}
                                                    onChange={() => handleToggleActive(slide)}
                                                    title="Activar o desactivar en el portal público"
                                                    className="mb-0 ms-1"
                                                />
                                            </div>

                                            <div className="d-flex gap-2">
                                                <Button
                                                    variant="outline-primary"
                                                    size="sm"
                                                    onClick={() => handleOpenEdit(slide)}
                                                    title="Editar diapositiva"
                                                >
                                                    <FaEdit />
                                                </Button>
                                                <Button
                                                    variant="outline-danger"
                                                    size="sm"
                                                    onClick={() => handleDelete(slide)}
                                                    title="Eliminar diapositiva"
                                                >
                                                    <FaTrash />
                                                </Button>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        );
                    })}
                </Row>
            )}

            {/* Modal Crear / Editar Diapositiva */}
            <Modal show={showModal} onHide={handleCloseModal} size="lg" backdrop="static" centered>
                <Modal.Header closeButton>
                    <Modal.Title className="fw-bold">
                        {editingSlide ? 'Editar Imagen del Carrusel' : 'Nueva Imagen del Carrusel'}
                    </Modal.Title>
                </Modal.Header>

                <Form onSubmit={handleSubmit}>
                    <Modal.Body className="p-4">
                        {formError && <Alert variant="danger" className="py-2 small">{formError}</Alert>}

                        {/* Selector de origen de imagen */}
                        <div className="mb-3">
                            <Form.Label className="fw-semibold small text-secondary d-block">
                                Origen de la Imagen *
                            </Form.Label>
                            <ButtonGroup size="sm" className="mb-3">
                                <Button
                                    variant={imageMode === 'upload' ? 'primary' : 'outline-secondary'}
                                    onClick={() => setImageMode('upload')}
                                    className="d-flex align-items-center gap-2 px-3"
                                >
                                    <FaUpload size={12} /> Subir archivo desde mi equipo
                                </Button>
                                <Button
                                    variant={imageMode === 'url' ? 'primary' : 'outline-secondary'}
                                    onClick={() => setImageMode('url')}
                                    className="d-flex align-items-center gap-2 px-3"
                                >
                                    <FaLink size={12} /> Usar URL o imagen existente
                                </Button>
                            </ButtonGroup>

                            {imageMode === 'upload' ? (
                                <Form.Group>
                                    <Form.Control
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp,image/avif"
                                        onChange={handleFileChange}
                                    />
                                    <Form.Text className="text-muted">
                                        {editingSlide
                                            ? 'Deje este campo sin seleccionar si desea conservar la imagen actual.'
                                            : 'Formatos admitidos: JPG, PNG, WEBP o AVIF (máximo 8 MB).'}
                                    </Form.Text>
                                </Form.Group>
                            ) : (
                                <Form.Group>
                                    <Form.Control
                                        type="text"
                                        placeholder="Ej: https://... o /images/carousel/analisis_datos.png"
                                        value={formData.imagen_url}
                                        onChange={(e) => setFormData({ ...formData, imagen_url: e.target.value })}
                                    />
                                    <div className="d-flex flex-wrap gap-1 mt-2">
                                        {[
                                            { label: 'Banner Análisis', path: '/images/carousel/analisis_datos.png' },
                                            { label: 'Banner Territorio', path: '/images/carousel/gestion_territorial.png' },
                                            { label: 'Banner Decisiones', path: '/images/carousel/toma_decisiones.png' }
                                        ].map(preset => (
                                            <Badge
                                                key={preset.path}
                                                bg="light"
                                                text="dark"
                                                className="border fw-normal px-2 py-1"
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => setFormData({ ...formData, imagen_url: preset.path })}
                                            >
                                                Usar {preset.label}
                                            </Badge>
                                        ))}
                                    </div>
                                </Form.Group>
                            )}
                        </div>

                        {/* Vista previa en vivo del banner */}
                        {currentPreviewSrc && (
                            <div
                                className="rounded-3 overflow-hidden position-relative mb-3 border shadow-sm bg-dark"
                                style={{ height: '185px' }}
                            >
                                <img
                                    src={currentPreviewSrc}
                                    alt="Vista previa"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.65 }}
                                />
                                <div
                                    className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column justify-content-center align-items-center text-center text-white p-3"
                                    style={{ background: 'linear-gradient(180deg, rgba(7,25,48,0.35), rgba(7,25,48,0.78))' }}
                                >
                                    <span className="badge bg-warning text-dark mb-2">Vista previa en portada</span>
                                    <h4 className="fw-bold mb-1">{formData.titulo || 'Título de la diapositiva'}</h4>
                                    {formData.subtitulo && (
                                        <p className="small text-light mb-0" style={{ maxWidth: '540px' }}>
                                            {formData.subtitulo}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}

                        <Row className="g-3">
                            <Col md={8}>
                                <Form.Group>
                                    <Form.Label className="small fw-semibold">Título Principal *</Form.Label>
                                    <Form.Control
                                        type="text"
                                        required
                                        maxLength={150}
                                        placeholder="Ej: Análisis Estratégico de Datos"
                                        value={formData.titulo}
                                        onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={4}>
                                <Form.Group>
                                    <Form.Label className="small fw-semibold">Orden</Form.Label>
                                    <Form.Control
                                        type="number"
                                        min={1}
                                        value={formData.orden}
                                        onChange={(e) => setFormData({ ...formData, orden: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={12}>
                                <Form.Group>
                                    <Form.Label className="small fw-semibold">Subtítulo / Descripción breve (opcional)</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={2}
                                        maxLength={300}
                                        placeholder="Descripción complementaria que acompaña al título sobre el banner..."
                                        value={formData.subtitulo}
                                        onChange={(e) => setFormData({ ...formData, subtitulo: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="small fw-semibold">Destino rápido (opcional)</Form.Label>
                                    <Form.Select
                                        value={
                                            QUICK_LINK_OPTIONS.some(o => o.url === formData.enlace_url)
                                                ? formData.enlace_url
                                                : '__custom__'
                                        }
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '__custom__') return;
                                            const found = QUICK_LINK_OPTIONS.find(o => o.url === val);
                                            setFormData(prev => ({
                                                ...prev,
                                                enlace_url: found ? found.url : '',
                                                texto_boton: found ? found.btn : prev.texto_boton
                                            }));
                                        }}
                                    >
                                        {QUICK_LINK_OPTIONS.map(opt => (
                                            <option key={opt.label} value={opt.url}>{opt.label}</option>
                                        ))}
                                        <option value="__custom__">URL personalizada...</option>
                                    </Form.Select>
                                </Form.Group>
                            </Col>

                            <Col md={6}>
                                <Form.Group>
                                    <Form.Label className="small fw-semibold">Ruta o URL del botón (opcional)</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Ej: /indicadores/tipo/Disponibilidad"
                                        value={formData.enlace_url}
                                        onChange={(e) => setFormData({ ...formData, enlace_url: e.target.value })}
                                    />
                                </Form.Group>
                            </Col>

                            {formData.enlace_url && (
                                <Col md={6}>
                                    <Form.Group>
                                        <Form.Label className="small fw-semibold">Texto del botón</Form.Label>
                                        <Form.Control
                                            type="text"
                                            maxLength={60}
                                            placeholder="Ej: Explorar Indicadores"
                                            value={formData.texto_boton}
                                            onChange={(e) => setFormData({ ...formData, texto_boton: e.target.value })}
                                        />
                                    </Form.Group>
                                </Col>
                            )}

                            <Col md={12}>
                                <div className="bg-light p-3 rounded-3 border mt-1">
                                    <Form.Check
                                        type="switch"
                                        id="modal-carrusel-activo"
                                        label={<strong>Mostrar esta diapositiva en el carrusel de la página inicial</strong>}
                                        checked={formData.es_activo}
                                        onChange={(e) => setFormData({ ...formData, es_activo: e.target.checked })}
                                    />
                                </div>
                            </Col>
                        </Row>
                    </Modal.Body>

                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseModal} disabled={saving}>
                            Cancelar
                        </Button>
                        <Button variant="primary" type="submit" disabled={saving}>
                            {saving ? <Spinner size="sm" animation="border" /> : (editingSlide ? 'Guardar Cambios' : 'Agregar al Carrusel')}
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </div>
    );
};

export default CarruselPage;
