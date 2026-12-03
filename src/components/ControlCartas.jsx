import React, { useEffect, useState } from 'react';

const API_PLATOS = 'http://localhost/idatrestaurant2025/public/api/platos';

const ControlCartas = () => {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Plato a la carta',
    estadoplato: 1,
    detail: '',
    price: '',
    discount: '',
    image: '/image/ambiente1.jpg'
  });

  const obtenerImagen = (nombre) => {
    const texto = (nombre || '').toLowerCase();
    if (texto.includes('lomo')) return '/image/Lomo saltado.PNG';
    if (texto.includes('bife')) return '/image/Bife de chorizo.PNG';
    if (texto.includes('ceviche')) return '/image/Ceviche mixto.PNG';
    if (texto.includes('tomahawk')) return '/image/Tomahawk prime.PNG';
    if (texto.includes('carapulcra')) return '/image/carapulcra.JPG';
    return '/image/ambiente1.jpg';
  };

  // 1. Cargar platos reales desde Laravel (GET)
  const cargarPlatos = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(API_PLATOS);
      if (!res.ok) throw new Error('No se pudo obtener la lista de platos');
      const data = await res.json();

      const mapeados = data.map((p) => ({
        id: p.idplato,
        name: p.nombreplato,
        category: p.categoria,
        estadoplato: Number(p.estadoplato),
        detail: Number(p.estadoplato) === 1 ? 'Visible en la carta pública' : 'Oculto en la carta pública',
        price: '38.00',
        discount: '',
        image: obtenerImagen(p.nombreplato)
      }));

      setDishes(mapeados);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPlatos();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const actualizado = {
        ...prev,
        [name]: name === 'estadoplato' ? Number(value) : value
      };
      if (name === 'name') {
        actualizado.image = obtenerImagen(value);
      }
      return actualizado;
    });
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setErrorMsg(null);
    setFormData({
      name: '',
      category: 'Plato a la carta',
      estadoplato: 1,
      detail: '',
      price: '',
      discount: '',
      image: '/image/ambiente1.jpg'
    });
    setViewMode('form');
  };

  const handleEdit = (dish) => {
    setEditingId(dish.id);
    setErrorMsg(null);
    setFormData({
      name: dish.name,
      category: dish.category,
      estadoplato: dish.estadoplato,
      detail: dish.detail || '',
      price: dish.price || '38.00',
      discount: dish.discount || '',
      image: dish.image
    });
    setViewMode('form');
  };

  // 2. Eliminar plato en MySQL (DELETE)
  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este platillo de la base de datos?')) return;

    try {
      const res = await fetch(`${API_PLATOS}/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.mensaje || 'Error al eliminar el plato');

      await cargarPlatos();
    } catch (err) {
      alert(err.message);
    }
  };

  // 3. Crear (POST) o Actualizar (PUT) plato en MySQL
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    const payload = {
      nombreplato: formData.name.trim(),
      categoria: formData.category,
      estadoplato: Number(formData.estadoplato)
    };

    try {
      const url = editingId ? `${API_PLATOS}/${editingId}` : API_PLATOS;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.mensaje || 'Error al guardar el plato en MySQL');
      }

      await cargarPlatos();
      setViewMode('list');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container my-4">
      {/* Encabezado del Panel */}
      <div className="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
        <div className="fs-1">📊</div>
        <div>
          <h2 className="fw-bold m-0">Panel de Control y Administración</h2>
          <p className="text-muted m-0">Gestión Centralizada de Carta conectada a MySQL (idatrestaurant)</p>
        </div>
      </div>

      {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

      {/* VISTA 1: LISTADO DE PLATOS */}
      {viewMode === 'list' && (
        <>
          <div className="d-flex justify-content-end mb-4">
            <button className="btn btn-danger btn-lg fw-bold" onClick={handleCreateNew}>
              + agregar nueva carta
            </button>
          </div>

          {loading ? (
            <p className="text-center py-5">Cargando platos desde Laravel...</p>
          ) : (
            <div className="row g-4">
              {dishes.map((dish) => (
                <div key={dish.id} className="col-12 col-sm-6 col-md-3">
                  <div className="card h-100 shadow-sm rounded-4 overflow-hidden">
                    <img
                      src={dish.image}
                      className="card-img-top"
                      alt={dish.name}
                      style={{ height: '160px', objectFit: 'cover' }}
                    />
                    <div className="card-body">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-secondary">{dish.category}</span>
                        <span className={`badge ${dish.estadoplato === 1 ? 'bg-success' : 'bg-dark'}`}>
                          {dish.estadoplato === 1 ? 'Activo' : 'Inactivo'}
                        </span>
                      </div>
                      <h5 className="card-title fw-bold mb-1">{dish.name}</h5>
                      <p className="card-text text-muted small mb-2">ID #{dish.id} — {dish.detail}</p>
                    </div>
                    <div className="card-footer bg-white border-0 d-flex justify-content-around pb-3">
                      <button
                        className="btn btn-outline-warning btn-sm fw-semibold px-3"
                        title="Editar"
                        onClick={() => handleEdit(dish)}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        className="btn btn-outline-danger btn-sm fw-semibold px-3"
                        title="Eliminar"
                        onClick={() => handleDelete(dish.id)}
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* VISTA 2: FORMULARIO CON PREVISUALIZACIÓN EN TIEMPO REAL */}
      {viewMode === 'form' && (
        <div className="row g-4 align-items-start">
          {/* Formulario Izquierda */}
          <div className="col-md-6">
            <div className="card p-4 rounded-4 shadow-sm">
              <h4 className="fw-bold mb-3">{editingId ? 'Editar Platillo' : 'Agregar Platillo'}</h4>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Nombre del Plato*</label>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Ej: Arroz con Mariscos"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Categoría*</label>
                  <select name="category" className="form-select" value={formData.category} onChange={handleChange}>
                    <option value="Plato a la carta">Plato a la carta</option>
                    <option value="Plato típico">Plato típico</option>
                    <option value="Comida Marina">Comida Marina</option>
                    <option value="Afrodisiaco">Afrodisiaco</option>
                    <option value="Especialidad">Especialidad</option>
                    <option value="Parrillas">Parrillas</option>
                    <option value="Postres">Postres</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Estado en Carta*</label>
                  <select
                    name="estadoplato"
                    className="form-select"
                    value={formData.estadoplato}
                    onChange={handleChange}
                  >
                    <option value={1}>1 - Activo (Visible en Menú)</option>
                    <option value={0}>0 - Inactivo (Oculto en Menú)</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Detalle visual (Previsualización)</label>
                  <textarea
                    name="detail"
                    className="form-control"
                    rows="2"
                    value={formData.detail}
                    onChange={handleChange}
                    placeholder="Descripción breve para vista previa..."
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Precio referencial (S/)</label>
                    <input
                      type="number"
                      step="0.01"
                      name="price"
                      className="form-control"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="45.00"
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Descuento (%)</label>
                    <input
                      type="number"
                      name="discount"
                      className="form-control"
                      value={formData.discount}
                      onChange={handleChange}
                      placeholder="10"
                    />
                  </div>
                </div>

                <div className="d-flex gap-2 mt-4">
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn btn-warning fw-bold text-white flex-grow-1"
                    style={{ backgroundColor: '#6b4403' }}
                  >
                    {saving ? 'Guardando en MySQL...' : editingId ? 'Guardar Cambios' : 'Confirmar y Agregar'}
                  </button>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setViewMode('list')}>
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Previsualización en Vivo (Derecha) */}
          <div className="col-md-6">
            <h5 className="fw-bold text-muted mb-3 text-center">Previsualización en tiempo real</h5>
            <div className="card shadow border-0 rounded-4 overflow-hidden mx-auto" style={{ maxWidth: '400px' }}>
              <img
                src={formData.image}
                alt="Previsualización"
                className="card-img-top"
                style={{ height: '220px', objectFit: 'cover' }}
              />
              <div className="card-body">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="badge bg-secondary">{formData.category || 'Categoría'}</span>
                  <span className={`badge ${formData.estadoplato === 1 ? 'bg-success' : 'bg-dark'}`}>
                    {formData.estadoplato === 1 ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <h3 className="card-title fw-bold text-dark">{formData.name || 'Nombre del plato'}</h3>
                <p className="card-text text-muted small">{formData.detail || 'Descripción breve del plato...'}</p>
                {formData.price && <h4 className="fw-bold text-dark mt-3">S/ {formData.price}</h4>}
                {formData.discount && <span className="badge bg-danger">-{formData.discount}% Dcto</span>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlCartas;