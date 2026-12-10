import React, { useEffect, useState } from 'react';

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost/idatrestaurant2025/public/api';

const API_PLATOS = `${API_BASE}/platos`;
const API_MESAS = `${API_BASE}/mesas`;
const API_CLIENTES = `${API_BASE}/clientes`;
const API_RESERVAS = `${API_BASE}/reservas`;

const extraerMensajeErrorServidor = (data, status, fallback) => {
  const errorValidacion = data?.errors
    ? Object.values(data.errors).flat()[0]
    : null;
  const mensajeServidor =
    data?.mensaje ||
    data?.message ||
    data?.error ||
    errorValidacion;
  if (mensajeServidor) return mensajeServidor;
  if (status === 409) {
    return 'Ya existe un registro con ese dato único (por ejemplo, DNI o correo electrónico).';
  }
  return fallback;
};

export default function AdminPanel({
  reservations = [],
  tables = [],
  onUpdateTableStatus,
  onUpdateReservation,
  onDeleteReservation
}) {
  const [activeTab, setActiveTab] = useState('mesas');

  // --- Estado para Mesas (CRUD real contra MySQL via Laravel) ---
  const [mesasList, setMesasList] = useState([]);
  const [loadingMesas, setLoadingMesas] = useState(false);
  const [mesaError, setMesaError] = useState(null);
  const [mesaMensaje, setMesaMensaje] = useState(null);
  const [showMesaForm, setShowMesaForm] = useState(false);
  const [editingMesaId, setEditingMesaId] = useState(null);
  const [mesaCodigo, setMesaCodigo] = useState('');
  const [mesaNombre, setMesaNombre] = useState('');
  const [mesaSillas, setMesaSillas] = useState(4);
  const [mesaUbicacion, setMesaUbicacion] = useState('Salón Principal');
  const [mesaDescripcion, setMesaDescripcion] = useState('Mesa operativa del salón');
  const [mesaEstadoUso, setMesaEstadoUso] = useState(1);

  // --- Estado para Clientes (CRUD real contra MySQL via Laravel) ---
  const [clientesList, setClientesList] = useState([]);
  const [loadingClientes, setLoadingClientes] = useState(false);
  const [clienteError, setClienteError] = useState(null);
  const [showClienteForm, setShowClienteForm] = useState(false);
  const [editingClienteId, setEditingClienteId] = useState(null);
  const [clienteDni, setClienteDni] = useState('');
  const [clienteNombres, setClienteNombres] = useState('');
  const [clienteTelefono, setClienteTelefono] = useState('');
  const [clienteCorreo, setClienteCorreo] = useState('');
  const [clienteEstado, setClienteEstado] = useState(1);

  // --- Estado para Reservas (CRUD real contra MySQL via Laravel) ---
  const [reservasList, setReservasList] = useState([]);
  const [loadingReservas, setLoadingReservas] = useState(false);
  const [reservaError, setReservaError] = useState(null);
  const [showReservaForm, setShowReservaForm] = useState(false);
  const [editingReservaId, setEditingReservaId] = useState(null);
  const [editingMesaAnteriorId, setEditingMesaAnteriorId] = useState(null);
  const [resClienteId, setResClienteId] = useState('');
  const [resMesaId, setResMesaId] = useState('');
  const [resFecha, setResFecha] = useState(() => new Date().toISOString().split('T')[0]);
  const [resHoraInicio, setResHoraInicio] = useState('13:00');
  const [resHoraFin, setResHoraFin] = useState('15:00');
  const [resPersonas, setResPersonas] = useState(2);
  const [resConsumoPlato, setResConsumoPlato] = useState('');
  const [resTipoPago, setResTipoPago] = useState('Efectivo');
  const [resEstado, setResEstado] = useState(1);

  // --- Estado para Platos (CRUD real contra MySQL via Laravel) ---
  const [dishes, setDishes] = useState([]);
  const [loadingDishes, setLoadingDishes] = useState(false);
  const [dishError, setDishError] = useState(null);
  const [showAddDish, setShowAddDish] = useState(false);
  const [editingDishId, setEditingDishId] = useState(null);
  const [newDishName, setNewDishName] = useState('');
  const [newDishCategory, setNewDishCategory] = useState('Plato a la carta');
  const [newDishEstado, setNewDishEstado] = useState(1);
  const [newDishDesc, setNewDishDesc] = useState('');
  const [newDishPrice, setNewDishPrice] = useState('');

  const categoriasDisponibles = [
    'Plato a la carta',
    'Plato típico',
    'Comida Marina',
    'Afrodisiaco',
    'Especialidad',
    'Carnes'
  ];

  const estadoUsoATexto = (estadoNum) => {
    const num = Number(estadoNum);
    if (num === 2) return 'Ocupada';
    if (num === 3) return 'Reservada';
    if (num === 0) return 'Mantenimiento';
    return 'Disponible';
  };

  const textoAEstadoUso = (texto) => {
    if (texto === 'Ocupada') return 2;
    if (texto === 'Reservada') return 3;
    if (texto === 'Mantenimiento') return 0;
    return 1;
  };

  const cargarMesas = async () => {
    setLoadingMesas(true);
    setMesaError(null);
    try {
      const res = await fetch(API_MESAS);
      if (!res.ok) throw new Error('No se pudo cargar /api/mesas desde Laravel');
      const data = await res.json();
      const mapeadas = data.map((m) => {
        const nombreMesaNormalizado = m.nombremessa ?? m.nombremesa ?? '';
        return {
          id: m.idmesa,
          codigoinventario: m.codigoinventario,
          nombremessa: nombreMesaNormalizado,
          descripcionmesa: m.descripcionmesa,
          ubicacionmesa: m.ubicacionmesa,
          capacity: Number(m.cantidadsillas ?? 4),
          estadouso: Number(m.estadouso ?? 1),
          estadogeneral: Number(m.estadogeneral ?? 1),
          status: estadoUsoATexto(m.estadouso)
        };
      });
      setMesasList(mapeadas);
      if (mapeadas.length > 0 && !resMesaId) {
        setResMesaId(String(mapeadas[0].id));
      }
      return mapeadas;
    } catch (err) {
      setMesaError(err.message);
      return [];
    } finally {
      setLoadingMesas(false);
    }
  };

  const handleOpenCreateMesa = () => {
    if (showMesaForm && !editingMesaId) {
      setShowMesaForm(false);
      return;
    }
    setEditingMesaId(null);
    setMesaCodigo('');
    setMesaNombre('');
    setMesaSillas(4);
    setMesaUbicacion('Salón Principal');
    setMesaDescripcion('Mesa operativa del salón');
    setMesaEstadoUso(1);
    setMesaError(null);
    setMesaMensaje(null);
    setShowMesaForm(true);
  };

  const handleStartEditMesa = (mesa) => {
    setEditingMesaId(mesa.id);
    setMesaCodigo(mesa.codigoinventario || '');
    setMesaNombre(mesa.nombremessa || '');
    setMesaSillas(Number(mesa.capacity) || 4);
    setMesaUbicacion(mesa.ubicacionmesa || 'Salón Principal');
    setMesaDescripcion(mesa.descripcionmesa || '');
    setMesaEstadoUso(Number(mesa.estadouso ?? 1));
    setMesaError(null);
    setMesaMensaje(null);
    setShowMesaForm(true);
  };

  const handleMesaSubmit = async (e) => {
    e.preventDefault();
    setMesaError(null);
    setMesaMensaje(null);
    const nombreLimpio = mesaNombre.trim();
    const payload = {
      codigoinventario: mesaCodigo.trim(),
      nombremessa: nombreLimpio,
      nombremesa: nombreLimpio,
      cantidadsillas: Number(mesaSillas) || 4,
      ubicacionmesa: mesaUbicacion.trim() || 'Salón Principal',
      descripcionmesa: mesaDescripcion.trim() || 'Mesa de salón',
      estadouso: Number(mesaEstadoUso),
      estadogeneral: 1
    };
    try {
      const url = editingMesaId ? `${API_MESAS}/${editingMesaId}` : API_MESAS;
      const method = editingMesaId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(data, res.status, 'Error al guardar la mesa en MySQL')
        );
      }
      await cargarMesas();
      setMesaMensaje(
        editingMesaId
          ? `Mesa "${payload.nombremessa}" actualizada en MySQL.`
          : `Mesa "${payload.nombremessa}" registrada en MySQL.`
      );
      setShowMesaForm(false);
      setEditingMesaId(null);
    } catch (err) {
      setMesaError(err.message);
    }
  };

  const actualizarEstadoMesaDirecto = async (mesaId, nuevoEstadoNum, nombreMesaTexto = '') => {
    const res = await fetch(`${API_MESAS}/${mesaId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        estadouso: Number(nuevoEstadoNum)
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        extraerMensajeErrorServidor(
          data,
          res.status,
          'No se pudo actualizar el estado de la mesa'
        )
      );
    }
    const mesasActualizadas = await cargarMesas();
    const textoEstado = estadoUsoATexto(nuevoEstadoNum);
    setMesaMensaje(
      `Estado de ${nombreMesaTexto || `Mesa #${mesaId}`} actualizado a "${textoEstado}".`
    );
    if (onUpdateTableStatus) {
      onUpdateTableStatus(nombreMesaTexto || mesaId, textoEstado);
    }
    return mesasActualizadas;
  };

  const handleChangeMesaStatus = async (mesa, nuevoTextoEstado) => {
    setMesaError(null);
    setMesaMensaje(null);
    const nuevoEstadoNum = textoAEstadoUso(nuevoTextoEstado);
    try {
      await actualizarEstadoMesaDirecto(mesa.id, nuevoEstadoNum, mesa.nombremessa);
    } catch (err) {
      setMesaError(err.message);
    }
  };

  const handleDeleteMesa = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta mesa de la base de datos?')) return;
    setMesaError(null);
    setMesaMensaje(null);
    try {
      const res = await fetch(`${API_MESAS}/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(data, res.status, 'No se pudo eliminar la mesa')
        );
      }
      await cargarMesas();
      setMesaMensaje('Mesa eliminada de la base de datos.');
    } catch (err) {
      setMesaError(err.message);
    }
  };

  // --- Funciones CRUD para Clientes ---
  const cargarClientes = async () => {
    setLoadingClientes(true);
    setClienteError(null);
    try {
      const res = await fetch(API_CLIENTES);
      if (!res.ok) throw new Error('No se pudo cargar /api/clientes desde Laravel');
      const data = await res.json();
      const mapeados = data.map((c) => ({
        id: c.idcliente,
        dni: c.dni || '',
        nombres: c.nombres || '',
        telefono: c.telefono || '',
        correo: c.correo || '',
        fechasistema: c.fechasistema || '',
        estadocliente: Number(c.estadocliente ?? 1)
      }));
      setClientesList(mapeados);
      if (mapeados.length > 0 && !resClienteId) {
        setResClienteId(String(mapeados[0].id));
      }
    } catch (err) {
      setClienteError(err.message);
    } finally {
      setLoadingClientes(false);
    }
  };

  const handleOpenCreateCliente = () => {
    if (showClienteForm && !editingClienteId) {
      setShowClienteForm(false);
      return;
    }
    setEditingClienteId(null);
    setClienteDni('');
    setClienteNombres('');
    setClienteTelefono('');
    setClienteCorreo('');
    setClienteEstado(1);
    setClienteError(null);
    setShowClienteForm(true);
  };

  const handleStartEditCliente = (cliente) => {
    setEditingClienteId(cliente.id);
    setClienteDni(cliente.dni || '');
    setClienteNombres(cliente.nombres || '');
    setClienteTelefono(cliente.telefono || '');
    setClienteCorreo(cliente.correo || '');
    setClienteEstado(Number(cliente.estadocliente) === 0 ? 0 : 1);
    setClienteError(null);
    setShowClienteForm(true);
  };

  const handleClienteSubmit = async (e) => {
    e.preventDefault();
    setClienteError(null);
    const payload = {
      dni: clienteDni.trim(),
      nombres: clienteNombres.trim(),
      telefono: clienteTelefono.trim(),
      correo: clienteCorreo.trim(),
      estadocliente: Number(clienteEstado)
    };
    try {
      const url = editingClienteId ? `${API_CLIENTES}/${editingClienteId}` : API_CLIENTES;
      const method = editingClienteId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(
            data,
            res.status,
            'Error al guardar el cliente en MySQL'
          )
        );
      }
      await cargarClientes();
      setShowClienteForm(false);
      setEditingClienteId(null);
    } catch (err) {
      setClienteError(err.message);
    }
  };

  const handleDeleteCliente = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este cliente de la base de datos?')) return;
    setClienteError(null);
    try {
      const res = await fetch(`${API_CLIENTES}/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(data, res.status, 'No se pudo eliminar el cliente')
        );
      }
      await cargarClientes();
    } catch (err) {
      setClienteError(err.message);
    }
  };

  // --- Funciones CRUD para Reservas ---
  const cargarReservas = async () => {
    setLoadingReservas(true);
    setReservaError(null);
    try {
      const res = await fetch(API_RESERVAS);
      if (!res.ok) throw new Error('No se pudo cargar /api/reservas desde Laravel');
      const data = await res.json();
      const mapeadas = data.map((r) => ({
        id: r.idreserva,
        clienteId: Number(r.cliente),
        mesaId: Number(r.mesa),
        fechareserva: r.fechareserva || '',
        horainicio: r.horainicio || '',
        horafin: r.horafin || '',
        cantidadpersonas: Number(r.cantidadpersonas ?? 2),
        consumo: r.consumo ?? r.motivo ?? '',
        tipopago: r.tipopago || 'Efectivo',
        estadoreserva: Number(r.estadoreserva ?? 1)
      }));
      setReservasList(mapeadas);
      return mapeadas;
    } catch (err) {
      setReservaError(err.message);
      return [];
    } finally {
      setLoadingReservas(false);
    }
  };

  const sincronizarMesaPorReservas = async (
    mesaIdNum,
    listaActualReservas,
    listaMesasActual = mesasList,
    reservaIgnoradaId = null
  ) => {
    if (!mesaIdNum) return;
    const tieneOtrasConfirmadas = listaActualReservas.some(
      (r) =>
        Number(r.mesaId) === Number(mesaIdNum) &&
        Number(r.id) !== Number(reservaIgnoradaId) &&
        Number(r.estadoreserva ?? 1) === 1
    );
    const mesaObj = listaMesasActual.find((m) => Number(m.id) === Number(mesaIdNum));
    if (!mesaObj) return;
    if (!tieneOtrasConfirmadas && Number(mesaObj.estadouso) === 3) {
      await actualizarEstadoMesaDirecto(mesaIdNum, 1, mesaObj.nombremessa).catch(() => {});
    }
  };

  const handleOpenCreateReserva = () => {
    if (showReservaForm && !editingReservaId) {
      setShowReservaForm(false);
      return;
    }
    setEditingReservaId(null);
    setEditingMesaAnteriorId(null);
    setResClienteId(clientesList.length > 0 ? String(clientesList[0].id) : '');
    setResMesaId(mesasList.length > 0 ? String(mesasList[0].id) : '');
    setResFecha(new Date().toISOString().split('T')[0]);
    setResHoraInicio('13:00');
    setResHoraFin('15:00');
    setResPersonas(2);
    setResConsumoPlato('');
    setResTipoPago('Efectivo');
    setResEstado(1);
    setReservaError(null);
    setShowReservaForm(true);
  };

  const handleStartEditReserva = (reserva) => {
    const mesaOriginal = Number(reserva.mesaId || 0) || null;
    setEditingReservaId(reserva.id);
    setEditingMesaAnteriorId(mesaOriginal);
    setResClienteId(String(reserva.clienteId || ''));
    setResMesaId(String(reserva.mesaId || ''));
    setResFecha(reserva.fechareserva || new Date().toISOString().split('T')[0]);
    setResHoraInicio(reserva.horainicio || '13:00');
    setResHoraFin(reserva.horafin || '15:00');
    setResPersonas(Number(reserva.cantidadpersonas) || 2);
    setResConsumoPlato(reserva.consumo ?? reserva.motivo ?? '');
    setResTipoPago(reserva.tipopago || 'Efectivo');
    setResEstado(Number(reserva.estadoreserva ?? 1));
    setReservaError(null);
    setShowReservaForm(true);
  };

  const handleReservaSubmit = async (e) => {
    e.preventDefault();
    setReservaError(null);
    const consumoLimpio = (resConsumoPlato || 'Reserva de salón').slice(0, 200).trim();
    const nuevaMesaId = Number(resMesaId);
    const mesaAnteriorId = Number(editingMesaAnteriorId || 0) || null;
    const payload = {
      cliente: Number(resClienteId),
      mesa: nuevaMesaId,
      fechareserva: resFecha,
      horainicio: resHoraInicio.trim(),
      horafin: (resHoraFin || resHoraInicio).trim(),
      cantidadpersonas: Number(resPersonas) || 2,
      consumo: consumoLimpio,
      motivo: consumoLimpio,
      tipopago: (resTipoPago || 'Efectivo').trim(),
      estadoreserva: Number(resEstado)
    };
    try {
      const url = editingReservaId ? `${API_RESERVAS}/${editingReservaId}` : API_RESERVAS;
      const method = editingReservaId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(
            data,
            res.status,
            'Error al guardar la reserva en MySQL'
          )
        );
      }
      const [reservasActualizadas, mesasFrescas] = await Promise.all([
        cargarReservas(),
        cargarMesas()
      ]);

      if (mesaAnteriorId && mesaAnteriorId !== nuevaMesaId) {
        await sincronizarMesaPorReservas(
          mesaAnteriorId,
          reservasActualizadas,
          mesasFrescas,
          editingReservaId
        );
      }

      if (payload.estadoreserva === 1) {
        const mesaObj = mesasFrescas.find((m) => Number(m.id) === nuevaMesaId);
        if (mesaObj && Number(mesaObj.estadouso) === 1) {
          await actualizarEstadoMesaDirecto(nuevaMesaId, 3, mesaObj.nombremessa).catch(() => {});
        }
      } else {
        await sincronizarMesaPorReservas(
          nuevaMesaId,
          reservasActualizadas,
          mesasFrescas,
          editingReservaId
        );
      }
      if (onUpdateReservation && editingReservaId) {
        onUpdateReservation(editingReservaId, payload);
      }
      setShowReservaForm(false);
      setEditingReservaId(null);
      setEditingMesaAnteriorId(null);
    } catch (err) {
      setReservaError(err.message);
    }
  };

  const handleDeleteReserva = async (id, mesaId) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta reserva de la base de datos?')) return;
    setReservaError(null);
    try {
      const res = await fetch(`${API_RESERVAS}/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(data, res.status, 'No se pudo eliminar la reserva')
        );
      }
      const [reservasActualizadas, mesasFrescas] = await Promise.all([
        cargarReservas(),
        cargarMesas()
      ]);
      await sincronizarMesaPorReservas(mesaId, reservasActualizadas, mesasFrescas, id);
      if (onDeleteReservation) {
        onDeleteReservation(id, mesaId);
      }
    } catch (err) {
      setReservaError(err.message);
    }
  };

  const obtenerNombreCliente = (clienteId) => {
    const encontrado = clientesList.find((c) => Number(c.id) === Number(clienteId));
    if (!encontrado) return `Cliente #${clienteId}`;
    return `${encontrado.nombres} (${encontrado.dni})`;
  };

  const obtenerNombreMesa = (mesaId) => {
    const encontrada = mesasList.find((m) => Number(m.id) === Number(mesaId));
    if (!encontrada) return `Mesa #${mesaId}`;
    return encontrada.nombremessa;
  };

  const obtenerImagen = (nombre) => {
    const texto = (nombre || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
    if (!texto) return encodeURI('/image/ambiente1.jpg');
    if (texto.includes('lomo')) return encodeURI('/image/lomo_saltado.PNG');
    if (texto.includes('bife')) return encodeURI('/image/bife_de_chorizo.JPG');
    if (texto.includes('tomahawk')) return encodeURI('/image/tomahawk_prime.PNG');
    if (texto.includes('conchas negras')) return encodeURI('/image/ceviche_conchas_negras.JPG');
    if (texto.includes('ceviche')) return encodeURI('/image/ceviche_mixto.JPG');
    if (texto.includes('carapulcra')) return encodeURI('/image/carapulcra.JPG');
    if (texto.includes('aji de gallina')) return encodeURI('/image/aji_de_gallina.JPG');
    if (texto.includes('anticucho')) return encodeURI('/image/anticuchos.JPG');
    if (texto.includes('arroz con mariscos')) return encodeURI('/image/arroz_con_mariscos.JPG');
    if (texto.includes('arroz con pato')) return encodeURI('/image/arroz_con_pato.JPG');
    if (texto.includes('causa')) return encodeURI('/image/causa_rellena.JPG');
    if (texto.includes('chicharron')) return encodeURI('/image/chicharron_de_pescado.JPG');
    if (texto.includes('jalea')) return encodeURI('/image/jalea_mixta.JPG');
    if (texto.includes('milanesa')) return encodeURI('/image/milanesa_de_pollo.JPG');
    if (texto.includes('parrilla')) return encodeURI('/image/parrilla_mixta.JPG');
    if (texto.includes('pizza')) return encodeURI('/image/pizza_artesanal.JPG');
    if (texto.includes('suspiro') || texto.includes('limeno') || texto.includes('postre')) {
      return encodeURI('/image/postre_limeño.JPG');
    }
    if (texto.includes('seco')) return encodeURI('/image/seco_de_res.JPG');
    if (texto.includes('tacu')) return encodeURI('/image/tacu_tacu.JPG');
    if (texto.includes('tallarin')) return encodeURI('/image/tallarines_verdes.JPG');
    if (texto.includes('tiradito')) return encodeURI('/image/tiradito_aji_amarillo.JPG');
    if (texto.includes('tres leches') || texto.includes('leche')) return encodeURI('/image/tres_leches.JPG');
    return encodeURI('/image/ambiente1.jpg');
  };

  const formatearPrecio = (valor) => {
    const limpio = String(valor ?? '38.00').replace(',', '.').trim();
    const num = parseFloat(limpio);
    return Number.isNaN(num) ? '38.00' : num.toFixed(2);
  };

  const cargarPlatos = async () => {
    setLoadingDishes(true);
    setDishError(null);
    try {
      const res = await fetch(API_PLATOS);
      if (!res.ok) throw new Error('No se pudo cargar /api/platos desde Laravel');
      const data = await res.json();
      const mapeados = data.map((p) => {
        const estadoNum = Number(p.estadoplato);
        return {
          id: p.idplato,
          name: p.nombreplato,
          category: p.categoria,
          estadoplato: estadoNum,
          description: estadoNum === 1 ? 'Activo en carta' : 'Inactivo en carta',
          price: formatearPrecio(p.precio ?? '38.00'),
          image: obtenerImagen(p.nombreplato)
        };
      });
      setDishes(mapeados);
    } catch (err) {
      setDishError(err.message);
    } finally {
      setLoadingDishes(false);
    }
  };

  useEffect(() => {
    cargarMesas();
    cargarClientes();
    cargarReservas();
    cargarPlatos();
  }, []);

  const handleOpenCreateDish = () => {
    if (showAddDish && !editingDishId) {
      setShowAddDish(false);
      return;
    }
    setEditingDishId(null);
    setNewDishName('');
    setNewDishCategory('Plato a la carta');
    setNewDishEstado(1);
    setNewDishDesc('');
    setNewDishPrice('38.00');
    setDishError(null);
    setShowAddDish(true);
  };

  const handleStartEditDish = (dish) => {
    setEditingDishId(dish.id);
    setNewDishName(dish.name || '');
    setNewDishCategory(dish.category || 'Plato a la carta');
    setNewDishEstado(Number(dish.estadoplato) === 0 ? 0 : 1);
    setNewDishDesc(dish.description || '');
    setNewDishPrice(String(dish.price ?? '38.00'));
    setDishError(null);
    setShowAddDish(true);
    setTimeout(() => {
      const formEl = document.getElementById('form-plato-admin');
      if (formEl) {
        formEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handleDeleteDish = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este platillo de la base de datos?')) return;
    try {
      const res = await fetch(`${API_PLATOS}/${id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json' }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(data, res.status, 'Error al eliminar el plato')
        );
      }
      await cargarPlatos();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddDishSubmit = async (e) => {
    e.preventDefault();
    setDishError(null);
    const nombreLimpio = newDishName.trim();
    const estadoNum = Number(newDishEstado);
    const precioNumero = Number(formatearPrecio(newDishPrice));
    const payload = {
      nombreplato: nombreLimpio,
      categoria: newDishCategory,
      estadoplato: estadoNum,
      precio: precioNumero
    };
    try {
      const url = editingDishId ? `${API_PLATOS}/${editingDishId}` : API_PLATOS;
      const method = editingDishId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          extraerMensajeErrorServidor(data, res.status, 'Error al guardar el plato en MySQL')
        );
      }
      await cargarPlatos();
      setShowAddDish(false);
      setEditingDishId(null);
      setNewDishName('');
      setNewDishDesc('');
      setNewDishPrice('');
    } catch (err) {
      setDishError(err.message);
    }
  };

  const reservasMostradas = reservasList.length > 0 ? reservasList : (reservations || []);
  const mesasSelectDisponibles = mesasList.length > 0 ? mesasList : (tables || []);

  return (
    <div className="container-fluid px-0 bg-white min-vh-100" translate="no">
      {/* Barra superior */}
      <div className="bg-dark text-white px-4 py-3 d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center gap-4">
          <h4 className="text-warning fw-bold mb-0 fs-4">Sabor y Estilo</h4>
          <div className="d-flex gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab('mesas')}
              className={`btn px-3 fw-bold fs-6 ${activeTab === 'mesas' ? 'btn-primary' : 'text-white bg-transparent border-0'}`}
            >
              Control de mesas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cartas')}
              className={`btn px-3 fw-bold fs-6 ${activeTab === 'cartas' ? 'btn-primary' : 'text-white bg-transparent border-0'}`}
            >
              Control de cartas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('clientes')}
              className={`btn px-3 fw-bold fs-6 ${activeTab === 'clientes' ? 'btn-primary' : 'text-white bg-transparent border-0'}`}
            >
              Control de clientes
            </button>
          </div>
        </div>
        <span className="badge bg-danger px-3 py-2 fw-bold fs-6">ADMINISTRADOR</span>
      </div>

      <div className="container py-2">
        <div className="d-flex align-items-center gap-3 mb-4">
          <div className="p-2 border rounded bg-light shadow-sm">
            <span className="fs-2">🖥️📊</span>
          </div>
          <div>
            <h2 className="fw-bold mb-0 text-dark fs-2">Panel de Control y Administración</h2>
            <p className="text-muted mb-0 fs-6">Gestión Centralizada de reservas, mesas, clientes y carta en tiempo real</p>
          </div>
        </div>

        {activeTab === 'mesas' && (
          <div className="row g-4">
            {/* Estado Operativo de Mesas (CRUD real con MySQL) */}
            <div className="col-12 col-lg-5">
              <div className="card shadow-sm p-4 border rounded-4 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
                  <h4 className="fw-bold mb-0 text-dark fs-4">Estado Operativo de Mesas</h4>
                  <button
                    type="button"
                    onClick={handleOpenCreateMesa}
                    className="btn btn-sm btn-success fw-bold px-3 py-2 rounded-pill"
                  >
                    {showMesaForm ? 'Cerrar' : '+ Nueva Mesa'}
                  </button>
                </div>
                {mesaError && <div className="alert alert-danger">{mesaError}</div>}
                {mesaMensaje && (
                  <div className="alert alert-success py-2 px-3 small" role="alert">
                    {mesaMensaje}
                  </div>
                )}
                {showMesaForm && (
                  <form onSubmit={handleMesaSubmit} className="p-3 mb-4 border rounded-3 bg-light">
                    <h6 className="fw-bold mb-3">
                      {editingMesaId ? `Editar Mesa (#${editingMesaId})` : 'Registrar Nueva Mesa en MySQL'}
                    </h6>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Código Inventario* (máx 10)</label>
                        <input
                          type="text"
                          maxLength={10}
                          className="form-control form-control-sm"
                          value={mesaCodigo}
                          onChange={(e) => setMesaCodigo(e.target.value)}
                          placeholder="Ej: INV-003"
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Nombre Mesa* (máx 10)</label>
                        <input
                          type="text"
                          maxLength={10}
                          className="form-control form-control-sm"
                          value={mesaNombre}
                          onChange={(e) => setMesaNombre(e.target.value)}
                          placeholder="Ej: M-03"
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Cantidad Sillas*</label>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          className="form-control form-control-sm"
                          value={mesaSillas}
                          onChange={(e) => setMesaSillas(e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Estado Uso</label>
                        <select
                          className="form-select form-select-sm"
                          value={mesaEstadoUso}
                          onChange={(e) => setMesaEstadoUso(Number(e.target.value))}
                        >
                          <option value={1}>Disponible</option>
                          <option value={2}>Ocupada</option>
                          <option value={3}>Reservada</option>
                          <option value={0}>Mantenimiento</option>
                        </select>
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Ubicación</label>
                        <input
                          type="text"
                          maxLength={100}
                          className="form-control form-control-sm"
                          value={mesaUbicacion}
                          onChange={(e) => setMesaUbicacion(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Descripción</label>
                        <input
                          type="text"
                          maxLength={150}
                          className="form-control form-control-sm"
                          value={mesaDescripcion}
                          onChange={(e) => setMesaDescripcion(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="d-flex justify-content-end gap-2 mt-3">
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => {
                          setShowMesaForm(false);
                          setEditingMesaId(null);
                        }}
                      >
                        Cancelar
                      </button>
                      <button type="submit" className="btn btn-sm btn-primary fw-bold">
                        {editingMesaId ? 'Guardar Cambios' : 'Crear Mesa'}
                      </button>
                    </div>
                  </form>
                )}
                {loadingMesas ? (
                  <p className="text-center py-3">Cargando mesas desde MySQL...</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {mesasList.map((m) => (
                      <div
                        key={m.id}
                        className="p-3 border rounded-3 bg-white d-flex justify-content-between align-items-center shadow-sm gap-2"
                      >
                        <div>
                          <strong className="fs-4 text-dark">{m.nombremessa}</strong>
                          <span className="badge bg-light text-secondary border ms-2">
                            {m.codigoinventario}
                          </span>
                          <div className="text-muted small mt-1">
                            Capacidad: {m.capacity} asientos · {m.ubicacionmesa}
                          </div>
                        </div>
                        <div className="d-flex align-items-center gap-2 flex-shrink-0">
                          <span
                            className="rounded-circle d-inline-block"
                            style={{
                              width: '14px',
                              height: '14px',
                              backgroundColor:
                                m.status === 'Disponible' ? '#28a745' :
                                m.status === 'Ocupada' ? '#dc3545' :
                                m.status === 'Reservada' ? '#ffc107' : '#fd7e14'
                            }}
                          ></span>
                          <select
                            className="form-select fw-bold border bg-light small"
                            value={m.status}
                            onChange={(e) => handleChangeMesaStatus(m, e.target.value)}
                            style={{ width: '145px' }}
                          >
                            <option value="Disponible">Disponible</option>
                            <option value="Ocupada">Ocupada</option>
                            <option value="Reservada">Reservada</option>
                            <option value="Mantenimiento">Mantenimiento</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => handleStartEditMesa(m)}
                            className="btn btn-sm p-1 border-0 bg-transparent fs-5"
                            title="Editar mesa"
                          >
                            ✏️
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMesa(m.id)}
                            className="btn btn-sm p-1 border-0 bg-transparent fs-5"
                            title="Eliminar mesa"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Informe de Reservas y Consumos (CRUD real con MySQL) */}
            <div className="col-12 col-lg-7">
              <div className="card shadow-sm p-4 border rounded-4 bg-white">
                <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
                  <h4 className="fw-bold mb-0 text-dark fs-4">Informe de Reservas y Consumos</h4>
                  <button
                    type="button"
                    onClick={handleOpenCreateReserva}
                    className="btn btn-sm btn-success fw-bold px-3 py-2 rounded-pill"
                  >
                    {showReservaForm ? 'Cerrar' : '+ Nueva Reserva'}
                  </button>
                </div>
                {reservaError && <div className="alert alert-danger">{reservaError}</div>}
                {showReservaForm && (
                  <form onSubmit={handleReservaSubmit} className="p-3 mb-4 border rounded-3 bg-light">
                    <h6 className="fw-bold mb-3">
                      {editingReservaId ? `Editar Reserva (#${editingReservaId})` : 'Registrar Nueva Reserva en MySQL'}
                    </h6>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Cliente*</label>
                        <select
                          className="form-select form-select-sm"
                          value={resClienteId}
                          onChange={(e) => setResClienteId(e.target.value)}
                          required
                        >
                          <option value="">Selecciona cliente...</option>
                          {clientesList.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.nombres} ({c.dni})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-bold mb-1">Mesa*</label>
                        <select
                          className="form-select form-select-sm"
                          value={resMesaId}
                          onChange={(e) => setResMesaId(e.target.value)}
                          required
                        >
                          <option value="">Selecciona mesa...</option>
                          {mesasSelectDisponibles.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.nombremessa || t.id}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-bold mb-1">Fecha*</label>
                        <input
                          type="date"
                          className="form-control form-control-sm"
                          value={resFecha}
                          onChange={(e) => setResFecha(e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-bold mb-1">Hora Inicio*</label>
                        <input
                          type="text"
                          maxLength={20}
                          className="form-control form-control-sm"
                          value={resHoraInicio}
                          onChange={(e) => setResHoraInicio(e.target.value)}
                          placeholder="13:00"
                          required
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-bold mb-1">Hora Fin</label>
                        <input
                          type="text"
                          maxLength={20}
                          className="form-control form-control-sm"
                          value={resHoraFin}
                          onChange={(e) => setResHoraFin(e.target.value)}
                          placeholder="15:00"
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-bold mb-1">Personas*</label>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          className="form-control form-control-sm"
                          value={resPersonas}
                          onChange={(e) => setResPersonas(e.target.value)}
                          required
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-bold mb-1">Tipo Pago</label>
                        <input
                          type="text"
                          maxLength={50}
                          className="form-control form-control-sm"
                          value={resTipoPago}
                          onChange={(e) => setResTipoPago(e.target.value)}
                          placeholder="Efectivo / Yape"
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-bold mb-1">Estado</label>
                        <select
                          className="form-select form-select-sm"
                          value={resEstado}
                          onChange={(e) => setResEstado(Number(e.target.value))}
                        >
                          <option value={1}>Confirmada</option>
                          <option value={0}>Cancelada</option>
                        </select>
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-bold mb-1">Consumo Plato</label>
                        <select
                          className="form-select form-select-sm"
                          value={resConsumoPlato}
                          onChange={(e) => setResConsumoPlato(e.target.value)}
                        >
                          <option value="">Selecciona un plato...</option>
                          {resConsumoPlato &&
                            !dishes.some((d) => d.name === resConsumoPlato) && (
                              <option value={resConsumoPlato}>{resConsumoPlato}</option>
                            )}
                          {dishes.map((d) => (
                            <option key={d.id} value={d.name}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="d-flex justify-content-end gap-2 mt-3">
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => {
                          setShowReservaForm(false);
                          setEditingReservaId(null);
                          setEditingMesaAnteriorId(null);
                        }}
                      >
                        Cancelar
                      </button>
                      <button type="submit" className="btn btn-sm btn-primary fw-bold">
                        {editingReservaId ? 'Guardar Cambios' : 'Crear Reserva'}
                      </button>
                    </div>
                  </form>
                )}
                {loadingReservas ? (
                  <p className="text-center py-3">Cargando reservas desde MySQL...</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle small mb-0">
                      <thead>
                        <tr className="text-muted border-bottom">
                          <th className="text-nowrap">Cliente</th>
                          <th translate="no" className="notranslate text-nowrap">Mesa</th>
                          <th className="text-nowrap">Fecha / Hora</th>
                          <th>Consumo Plato / Pax</th>
                          <th className="text-nowrap">Estado</th>
                          <th className="text-nowrap">Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reservasMostradas.map((res) => (
                          <tr key={res.id}>
                            <td className="fw-bold">
                              {res.clienteId ? obtenerNombreCliente(res.clienteId) : res.clientName}
                            </td>
                            <td className="text-nowrap">
                              <span className="badge bg-secondary" translate="no">
                                {res.mesaId ? obtenerNombreMesa(res.mesaId) : res.tableId}
                              </span>
                            </td>
                            <td className="text-muted text-nowrap">
                              <div>{res.fechareserva || res.date}</div>
                              <div>{res.horainicio || res.time}</div>
                            </td>
                            <td className="text-primary fw-bold" style={{ minWidth: '155px' }}>
                              {(res.consumo ?? res.motivo ?? res.dish) || 'Sin plato'} ({res.cantidadpersonas || 2} pax)
                            </td>
                            <td className="text-nowrap">
                              <span className={`badge px-2 py-1 ${Number(res.estadoreserva ?? 1) === 1 ? 'bg-success' : 'bg-secondary'}`}>
                                {Number(res.estadoreserva ?? 1) === 1 ? 'Confirmada' : 'Cancelada'}
                              </span>
                            </td>
                            <td className="text-nowrap">
                              <div className="d-flex gap-2">
                                <button
                                  type="button"
                                  className="btn btn-sm p-1 border-0 bg-transparent fs-6"
                                  onClick={() => handleStartEditReserva(res)}
                                  title="Editar"
                                >
                                  ✏️
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-sm p-1 border-0 bg-transparent fs-6"
                                  onClick={() => handleDeleteReserva(res.id, res.mesaId)}
                                  title="Eliminar"
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cartas' && (
          <div>
            <div className="d-flex justify-content-end mb-4">
              <button
                type="button"
                onClick={handleOpenCreateDish}
                className="btn text-white fw-bold px-4 py-2 rounded-pill shadow-sm fs-5"
                style={{ backgroundColor: '#a93226' }}
              >
                {showAddDish ? 'Cerrar Formulario' : 'agregar nueva carta'}
              </button>
            </div>
            {dishError && <div className="alert alert-danger">{dishError}</div>}
            {showAddDish && (
              <div id="form-plato-admin" className="card shadow-sm p-4 border rounded-4 mb-5 bg-white">
                <h4 className="fw-bold mb-3 text-dark">
                  {editingDishId ? `Editar Plato del Menú (#${editingDishId})` : 'Agregar Nuevo Plato al Menú'}
                </h4>
                <form onSubmit={handleAddDishSubmit} className="row g-3 fs-6">
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Nombre del Plato*</label>
                    <input
                      type="text"
                      className="form-control fs-6"
                      value={newDishName}
                      onChange={(e) => setNewDishName(e.target.value)}
                      required
                      placeholder="Ej: Trio marino"
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Categoría*</label>
                    <select
                      className="form-select fs-6"
                      value={newDishCategory}
                      onChange={(e) => setNewDishCategory(e.target.value)}
                    >
                      {!categoriasDisponibles.includes(newDishCategory) && newDishCategory && (
                        <option value={newDishCategory}>{newDishCategory}</option>
                      )}
                      {categoriasDisponibles.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-bold">Estado en Carta*</label>
                    <select
                      className="form-select fs-6"
                      value={newDishEstado}
                      onChange={(e) => setNewDishEstado(Number(e.target.value))}
                    >
                      <option value={1}>1 - Activo (Visible en Menú)</option>
                      <option value={0}>0 - Inactivo (Oculto en Menú)</option>
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold">Detalle del plato</label>
                    <input
                      type="text"
                      className="form-control fs-6"
                      value={newDishDesc}
                      onChange={(e) => setNewDishDesc(e.target.value)}
                      placeholder="Ej: Ceviche clásico, Arroz con mariscos..."
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-bold">Precio referencial (S/)</label>
                    <input
                      type="text"
                      className="form-control fs-6"
                      value={newDishPrice}
                      onChange={(e) => setNewDishPrice(e.target.value)}
                      placeholder="50.00"
                    />
                  </div>
                  <div className="col-12 text-end d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-secondary px-4 fw-bold fs-5"
                      onClick={() => {
                        setShowAddDish(false);
                        setEditingDishId(null);
                      }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="btn text-white px-4 fw-bold fs-5"
                      style={{ backgroundColor: '#2e4033' }}
                    >
                      {editingDishId ? 'Guardar Cambios' : 'Confirmar y Agregar'}
                    </button>
                  </div>
                </form>
              </div>
            )}
            {loadingDishes ? (
              <p className="text-center py-4">Cargando platos desde MySQL...</p>
            ) : (
              <div className="row g-4">
                {dishes.map((d) => (
                  <div key={d.id} className="col-12 col-sm-6 col-md-3">
                    <div className="card shadow-sm border rounded-4 overflow-hidden h-100 bg-white p-2">
                      <img src={d.image} alt={d.name} className="card-img-top rounded-3" style={{ height: '160px', objectFit: 'cover' }} />
                      <div className="card-body px-2 py-3">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="badge bg-light text-secondary border px-2 py-1 fs-6">{d.category}</span>
                          <span className={`badge ${d.estadoplato === 1 ? 'bg-success' : 'bg-dark'}`}>
                            {d.estadoplato === 1 ? 'Activo' : 'Inactivo'}
                          </span>
                        </div>
                        <h4 className="fw-bold mb-1 text-dark fs-4">{d.name}</h4>
                        <p className="text-muted fs-6 mb-2">{d.description}</p>
                        <h4 className="fw-bold text-dark mb-3">S/ {d.price}</h4>
                        <div className="d-flex justify-content-around border-top pt-2">
                          <button
                            type="button"
                            onClick={() => handleStartEditDish(d)}
                            className="btn btn-sm d-flex align-items-center gap-1 text-dark fw-bold border-0 bg-transparent fs-6"
                          >
                            <span className="badge bg-warning text-dark rounded-circle p-2 shadow-sm fs-6">✏️</span> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDish(d.id)}
                            className="btn btn-sm d-flex align-items-center gap-1 text-dark fw-bold border-0 bg-transparent fs-6"
                          >
                            <span className="badge bg-danger text-white rounded-circle p-2 shadow-sm fs-6">🗑️</span> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'clientes' && (
          <div className="card shadow-sm p-4 border rounded-4 bg-white">
            <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
              <h4 className="fw-bold mb-0 text-dark fs-4">Gestión de Clientes (MySQL)</h4>
              <button
                type="button"
                onClick={handleOpenCreateCliente}
                className="btn btn-sm btn-success fw-bold px-3 py-2 rounded-pill"
              >
                {showClienteForm ? 'Cerrar' : '+ Nuevo Cliente'}
              </button>
            </div>
            {clienteError && <div className="alert alert-danger">{clienteError}</div>}
            {showClienteForm && (
              <form onSubmit={handleClienteSubmit} className="p-3 mb-4 border rounded-3 bg-light">
                <h6 className="fw-bold mb-3">
                  {editingClienteId ? `Editar Cliente (#${editingClienteId})` : 'Registrar Nuevo Cliente en MySQL'}
                </h6>
                <div className="row g-3">
                  <div className="col-md-3">
                    <label className="form-label small fw-bold mb-1">DNI* (máx 8)</label>
                    <input
                      type="text"
                      maxLength={8}
                      className="form-control form-control-sm"
                      value={clienteDni}
                      onChange={(e) => setClienteDni(e.target.value)}
                      placeholder="Ej: 12345678"
                      required
                    />
                  </div>
                  <div className="col-md-5">
                    <label className="form-label small fw-bold mb-1">Nombres Completos* (máx 200)</label>
                    <input
                      type="text"
                      maxLength={200}
                      className="form-control form-control-sm"
                      value={clienteNombres}
                      onChange={(e) => setClienteNombres(e.target.value)}
                      placeholder="Ej: Percy Miguel Ruiz"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold mb-1">Teléfono* (máx 20)</label>
                    <input
                      type="text"
                      maxLength={20}
                      className="form-control form-control-sm"
                      value={clienteTelefono}
                      onChange={(e) => setClienteTelefono(e.target.value)}
                      placeholder="Ej: 987654321"
                      required
                    />
                  </div>
                  <div className="col-md-8">
                    <label className="form-label small fw-bold mb-1">Correo Electrónico* (máx 100)</label>
                    <input
                      type="email"
                      maxLength={100}
                      className="form-control form-control-sm"
                      value={clienteCorreo}
                      onChange={(e) => setClienteCorreo(e.target.value)}
                      placeholder="cliente@correo.com"
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold mb-1">Estado Cliente</label>
                    <select
                      className="form-select form-select-sm"
                      value={clienteEstado}
                      onChange={(e) => setClienteEstado(Number(e.target.value))}
                    >
                      <option value={1}>1 - Activo</option>
                      <option value={0}>0 - Inactivo</option>
                    </select>
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2 mt-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => {
                      setShowClienteForm(false);
                      setEditingClienteId(null);
                    }}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn btn-sm btn-primary fw-bold">
                    {editingClienteId ? 'Guardar Cambios' : 'Crear Cliente'}
                  </button>
                </div>
              </form>
            )}
            {loadingClientes ? (
              <p className="text-center py-3">Cargando clientes desde MySQL...</p>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle fs-6">
                  <thead>
                    <tr className="text-muted border-bottom">
                      <th>DNI</th>
                      <th>Nombres</th>
                      <th>Teléfono</th>
                      <th>Correo</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientesList.map((c) => (
                      <tr key={c.id}>
                        <td className="fw-bold">{c.dni}</td>
                        <td>{c.nombres}</td>
                        <td>{c.telefono}</td>
                        <td>{c.correo}</td>
                        <td className="text-muted">{c.fechasistema}</td>
                        <td>
                          <span className={`badge ${c.estadocliente === 1 ? 'bg-success' : 'bg-secondary'}`}>
                            {c.estadocliente === 1 ? 'Activo' : 'Inactivo'}
                          </span>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleStartEditCliente(c)}
                              className="btn btn-sm p-1 border-0 bg-transparent fs-5"
                              title="Editar cliente"
                            >
                              ✏️
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCliente(c.id)}
                              className="btn btn-sm p-1 border-0 bg-transparent fs-5"
                              title="Eliminar cliente"
                            >
                              🗑️
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

