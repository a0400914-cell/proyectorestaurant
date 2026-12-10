import React, { useEffect, useState } from 'react';
import PaymentSection from './PaymentSection';

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost/idatrestaurant2025/public/api';

const API_MESAS = `${API_BASE}/mesas`;
const API_PLATOS = `${API_BASE}/platos`;
const API_HORARIOS = `${API_BASE}/horarios`;
const API_RESERVAS = `${API_BASE}/reservas`;
const API_CLIENTES = `${API_BASE}/clientes`;

const HORARIO_DEFECTO = {
  apertura: '08:00',
  cierre: '23:59',
  findesemana: 0
};

const normalizarHora = (valor, fallback) => {
  if (!valor || typeof valor !== 'string') return fallback;
  return valor.slice(0, 5);
};

const aMinutos = (horaStr) => {
  if (!horaStr || !horaStr.includes(':')) return 0;
  const [h, m] = horaStr.split(':').map(Number);
  return h * 60 + m;
};

const deMinutosAHora = (totalMinutos) => {
  const minutosDia = Math.max(0, Math.min(totalMinutos, 23 * 60 + 59));
  const hh = String(Math.floor(minutosDia / 60)).padStart(2, '0');
  const mm = String(minutosDia % 60).padStart(2, '0');
  return `${hh}:${mm}`;
};

const esSabado = (fechaStr) => {
  if (!fechaStr) return false;
  const [y, m, d] = fechaStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay() === 6;
};

const calcularHoraSalida = (horaEntrada, horaCierre, horasExtra = 2) => {
  if (!horaEntrada || !horaEntrada.includes(':')) return '';
  const inicioMin = aMinutos(horaEntrada);
  const cierreMin = aMinutos(horaCierre || '23:59');
  const totalMinutos = inicioMin + horasExtra * 60;
  return deMinutosAHora(Math.min(totalMinutos, cierreMin));
};

const calcularMaxHoraEntrada = (horaApertura, horaCierre, duracionHoras = 2) => {
  const minApertura = aMinutos(horaApertura || '08:00');
  const maxCierre = aMinutos(horaCierre || '23:59');
  const margenMinutos = Math.max(duracionHoras, 1) * 60;
  const limite = Math.max(minApertura, maxCierre - margenMinutos);
  return deMinutosAHora(limite);
};

const esReservaVencida = (fechaStr, horaFinStr) => {
  if (!fechaStr) return false;
  const ahora = new Date();
  const hoyLocal = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(
    2,
    '0'
  )}-${String(ahora.getDate()).padStart(2, '0')}`;

  if (fechaStr < hoyLocal) return true;
  if (fechaStr > hoyLocal) return false;

  const horaActualHHMM = `${String(ahora.getHours()).padStart(2, '0')}:${String(
    ahora.getMinutes()
  ).padStart(2, '0')}`;
  return aMinutos(normalizarHora(horaFinStr, '23:59')) <= aMinutos(horaActualHHMM);
};

const esReservaConfirmadaActiva = (r) => {
  const estado = Number(r?.estadoreserva ?? 1);
  if (estado === 0) return false;
  const fechaStr = String(r?.fechareserva || r?.date || '').slice(0, 10);
  const horaFinStr = r?.horafin || r?.endTime || r?.horainicio || r?.time;
  return !esReservaVencida(fechaStr, horaFinStr);
};

const estadoUsoATexto = (estadoNum) => {
  const num = Number(estadoNum);
  if (num === 2) return 'Ocupada';
  if (num === 3) return 'Reservada';
  if (num === 0) return 'Mantenimiento';
  return 'Disponible';
};

// Busca únicamente clientes ya registrados previamente por el administrador
const resolverClienteId = async ({ esAdmin, nombreIngresado, user }) => {
  const idDirecto = user?.idcliente ?? user?.cliente_id ?? user?.id_cliente;
  if (!esAdmin && idDirecto && Number(idDirecto) > 0) {
    return Number(idDirecto);
  }

  const nombreObjetivo = (
    esAdmin
      ? nombreIngresado
      : user?.nombres || user?.name || user?.username || ''
  ).trim();

  const dniObjetivo = String(user?.dni || '').trim();
  const correoObjetivo = String(user?.correo || user?.email || '')
    .trim()
    .toLowerCase();

  const resLista = await fetch(API_CLIENTES, {
    headers: { Accept: 'application/json' }
  });
  if (!resLista.ok) {
    throw new Error('No se pudo consultar la lista de clientes en el servidor.');
  }

  const clientes = await resLista.json();
  const listaSegura = Array.isArray(clientes) ? clientes : clientes?.data || [];
  const obtenerIdCliente = (c) => Number(c?.idcliente ?? c?.id ?? 0);

  if (dniObjetivo) {
    const porDni = listaSegura.find((c) => String(c.dni || '').trim() === dniObjetivo);
    if (porDni && obtenerIdCliente(porDni) > 0) return obtenerIdCliente(porDni);
  }

  if (!esAdmin && correoObjetivo) {
    const porCorreo = listaSegura.find(
      (c) => String(c.correo || '').trim().toLowerCase() === correoObjetivo
    );
    if (porCorreo && obtenerIdCliente(porCorreo) > 0) return obtenerIdCliente(porCorreo);
  }

  const nombreNorm = nombreObjetivo.toLowerCase();
  if (!nombreNorm) {
    throw new Error('Ingrese el nombre del cliente registrado.');
  }

  const coincidenciasExactas = listaSegura.filter(
    (c) => String(c.nombres || c.nombre || '').trim().toLowerCase() === nombreNorm
  );

  if (coincidenciasExactas.length === 1 && obtenerIdCliente(coincidenciasExactas[0]) > 0) {
    return obtenerIdCliente(coincidenciasExactas[0]);
  }

  if (coincidenciasExactas.length > 1) {
    throw new Error(
      'Existen varios clientes con ese mismo nombre. Verifique el registro en Control de clientes.'
    );
  }

  throw new Error(
    'El cliente no está registrado. Un cliente nuevo debe ser registrado primero por el administrador en Control de clientes.'
  );
};

export default function Reservations({
  user,
  existingReservations = [],
  onAddReservation,
  tables = []
}) {
  const esAdmin =
    user?.role === 'admin' ||
    user?.rol === 'admin' ||
    user?.tipo === 'admin' ||
    user?.name === 'adm';

  const [selectedTable, setSelectedTable] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [duracionHoras, setDuracionHoras] = useState(2);
  const [dish, setDish] = useState('Plato para Reservar');
  const [nombreCliente, setNombreCliente] = useState('');

  const [showPayment, setShowPayment] = useState(false);
  const [reservaPendiente, setReservaPendiente] = useState(null);
  const [ultimaReservaId, setUltimaReservaId] = useState(null);
  const [guardandoReserva, setGuardandoReserva] = useState(false);
  const [mesasDisponibles, setMesasDisponibles] = useState(tables);
  const [loadingMesas, setLoadingMesas] = useState(false);
  const [platosMenu, setPlatosMenu] = useState([]);
  const [horarioConfig, setHorarioConfig] = useState(HORARIO_DEFECTO);
  const [reservasRegistradas, setReservasRegistradas] = useState([]);

  const maxHoraEntrada = calcularMaxHoraEntrada(
    horarioConfig.apertura,
    horarioConfig.cierre,
    duracionHoras
  );

  const exitTime = calcularHoraSalida(time, horarioConfig.cierre, duracionHoras);

  const normalizarReservasLista = (rawReservas, rawProps = []) => {
    const desdeApi = (Array.isArray(rawReservas) ? rawReservas : [])
      .filter((r) => esReservaConfirmadaActiva(r))
      .map((r) => ({
        idreserva: r.idreserva ?? r.id,
        mesaId: Number(r.mesa ?? r.mesaId ?? 0),
        fecha: String(r.fechareserva || r.date || '').slice(0, 10),
        horaInicio: normalizarHora(r.horainicio || r.startTime || r.time, ''),
        horaFin: normalizarHora(r.horafin || r.endTime || r.horainicio || r.time, ''),
        ini: aMinutos(normalizarHora(r.horainicio || r.startTime || r.time, '00:00')),
        fin: aMinutos(normalizarHora(r.horafin || r.endTime || r.horainicio || r.time, '00:00'))
      }));

    const desdeProps = Array.isArray(rawProps)
      ? rawProps
          .filter((r) => esReservaConfirmadaActiva(r))
          .map((r) => ({
            idreserva: r.idreserva ?? r.id,
            mesaId: Number(r.mesaId ?? r.mesa ?? 0),
            fecha: String(r.fechareserva || r.date || '').slice(0, 10),
            horaInicio: normalizarHora(r.horainicio || r.startTime || r.time, ''),
            horaFin: normalizarHora(r.horafin || r.endTime || r.horainicio || r.time, ''),
            ini: aMinutos(normalizarHora(r.horainicio || r.startTime || r.time, '00:00')),
            fin: aMinutos(normalizarHora(r.horafin || r.endTime || r.horainicio || r.time, '00:00'))
          }))
      : [];

    const idsVistos = new Set();
    return [...desdeApi, ...desdeProps].filter((item) => {
      if (item.idreserva != null) {
        if (idsVistos.has(String(item.idreserva))) return false;
        idsVistos.add(String(item.idreserva));
      }
      return true;
    });
  };

  // Libera automáticamente en MySQL (estadouso=1) las mesas en estado 3 cuya reserva ya venció
  const sincronizarMesasYReservas = async () => {
    setLoadingMesas(true);
    try {
      const [resMesas, resReservas] = await Promise.all([
        fetch(API_MESAS, { headers: { Accept: 'application/json' } }),
        fetch(API_RESERVAS, { headers: { Accept: 'application/json' } })
      ]);

      let arregloReservas = [];
      if (resReservas.ok) {
        const dataRes = await resReservas.json();
        arregloReservas = Array.isArray(dataRes)
          ? dataRes
          : Array.isArray(dataRes?.data)
          ? dataRes.data
          : [];
        setReservasRegistradas(arregloReservas);
      }

      if (!resMesas.ok) return;
      const dataMesas = await resMesas.json();
      const arregloMesas = Array.isArray(dataMesas)
        ? dataMesas
        : Array.isArray(dataMesas?.data)
        ? dataMesas.data
        : [];

      const vigentes = normalizarReservasLista(arregloReservas, existingReservations);
      const mesasVencidasALiberar = [];

      const mapeadas = arregloMesas.map((m) => {
        const mesaIdNum = Number(m.idmesa);
        let estadoUsoNum = Number(m.estadouso ?? 1);
        const tieneReservaVigente = vigentes.some((r) => r.mesaId === mesaIdNum);

        // Si en BD figura Reservada (3) pero todas sus reservas ya vencieron, se libera a Disponible (1)
        if (estadoUsoNum === 3 && !tieneReservaVigente) {
          estadoUsoNum = 1;
          mesasVencidasALiberar.push(mesaIdNum);
        }

        return {
          id: m.nombremessa ?? m.nombremesa ?? m.idmesa,
          mesaId: mesaIdNum,
          capacity: Number(m.cantidadsillas ?? 4),
          estadouso: estadoUsoNum,
          estadoBD: estadoUsoATexto(estadoUsoNum)
        };
      });

      setMesasDisponibles(mapeadas);

      if (mesasVencidasALiberar.length > 0) {
        await Promise.all(
          mesasVencidasALiberar.map((idMesa) =>
            fetch(`${API_MESAS}/${idMesa}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
              },
              body: JSON.stringify({ estadouso: 1 })
            }).catch(() => {})
          )
        );
      }
    } catch {
      // Mantiene prop tables si falla la red
    } finally {
      setLoadingMesas(false);
    }
  };

  useEffect(() => {
    let active = true;

    const fetchHorario = async () => {
      try {
        const res = await fetch(API_HORARIOS, {
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        const registro = Array.isArray(data) ? data[0] : data?.data?.[0] ?? data;
        if (!registro) return;

        setHorarioConfig({
          apertura: normalizarHora(registro.apertura, HORARIO_DEFECTO.apertura),
          cierre: HORARIO_DEFECTO.cierre,
          findesemana: Number(registro.findesemana ?? HORARIO_DEFECTO.findesemana)
        });
      } catch {
        // Mantiene HORARIO_DEFECTO
      }
    };

    fetchHorario();
    sincronizarMesasYReservas();

    // Revisa cada 30 segundos si alguna reserva venció para liberar la mesa automáticamente
    const intervalo = setInterval(() => {
      sincronizarMesasYReservas();
    }, 30000);

    return () => {
      active = false;
      clearInterval(intervalo);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchPlatos = async () => {
      try {
        const res = await fetch(API_PLATOS, {
          headers: { Accept: 'application/json' }
        });
        if (!res.ok) return;
        const raw = await res.json();
        if (!active) return;

        const arregloPlatos = Array.isArray(raw)
          ? raw
          : Array.isArray(raw?.data)
          ? raw.data
          : [];

        const lista = arregloPlatos
          .filter((p) => Number(p.estadoplato ?? p.estado ?? 1) === 1)
          .map((p) => ({
            id: p.idplato ?? p.id,
            nombre: p.nombreplato ?? p.nombre ?? 'Plato sin nombre',
            precio: p.precio ?? p.preciounitario ?? null
          }));

        setPlatosMenu(lista);
      } catch {
        // Mantiene lista vacía
      }
    };

    fetchPlatos();
    return () => {
      active = false;
    };
  }, []);

  const handleDateChange = (e) => {
    const nuevaFecha = e.target.value;
    if (esSabado(nuevaFecha)) {
      alert('Los sábados no atendemos. Solo atendemos de domingo a viernes.');
      setDate('');
      return;
    }
    setDate(nuevaFecha);
  };

  const handleDuracionChange = (e) => {
    const nuevasHoras = Number(e.target.value);
    setDuracionHoras(nuevasHoras);

    const nuevoMaximo = calcularMaxHoraEntrada(
      horarioConfig.apertura,
      horarioConfig.cierre,
      nuevasHoras
    );

    if (time && aMinutos(time) > aMinutos(nuevoMaximo)) {
      alert(
        `Con una duración de ${nuevasHoras} ${
          nuevasHoras === 1 ? 'hora' : 'horas'
        }, la última hora de ingreso es ${nuevoMaximo} (cierre a las ${horarioConfig.cierre}).`
      );
      setTime('');
    }
  };

  const obtenerReservasConfirmadasVigentes = () => {
    return normalizarReservasLista(reservasRegistradas, existingReservations);
  };

  const hayCruceHorario = (idMesaNum, fechaSel, horaIniStr, horaFinStr) => {
    const inicioNuevo = aMinutos(normalizarHora(horaIniStr, '00:00'));
    const finNuevo = aMinutos(normalizarHora(horaFinStr, '00:00'));

    return obtenerReservasConfirmadasVigentes().some(
      (item) =>
        item.mesaId === idMesaNum &&
        item.fecha === fechaSel &&
        inicioNuevo < item.fin &&
        finNuevo > item.ini
    );
  };

  // Libera automáticamente si ya venció su hora; mantiene Reservada si sigue vigente
  const evaluarEstadoMesa = (mesaObj, reservasVigentesGlobales) => {
    const idMesaNum = Number(mesaObj?.mesaId ?? mesaObj?.id);
    const estadoUsoNum = Number(mesaObj?.estadouso ?? 1);
    const reservasVigentesMesa = reservasVigentesGlobales.filter(
      (r) => r.mesaId === idMesaNum
    );
    const tieneFechaYHora = Boolean(date && time && exitTime);
    const ocupadaEnHorario = tieneFechaYHora
      ? hayCruceHorario(idMesaNum, date, time, exitTime)
      : false;

    let estadoActual = 'Disponible';
    if (estadoUsoNum === 0) {
      estadoActual = 'Mantenimiento';
    } else if (estadoUsoNum === 2) {
      estadoActual = 'Ocupada';
    } else if (ocupadaEnHorario || reservasVigentesMesa.length > 0) {
      estadoActual = 'Reservada';
    }

    return {
      estadoActual,
      esSeleccionable: estadoActual === 'Disponible',
      reservasVigentesMesa
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const clienteFinal = esAdmin
      ? nombreCliente.trim()
      : user
      ? user.name
      : 'Cliente Anónimo';

    if (!clienteFinal) {
      alert('Por favor ingrese el nombre del cliente para la reserva.');
      return;
    }

    if (!selectedTable || !date || !time) {
      alert('Por favor complete todos los campos y seleccione una mesa.');
      return;
    }

    if (esSabado(date)) {
      alert('Los sábados no atendemos. Por favor elija una fecha de domingo a viernes.');
      return;
    }

    const entradaMin = aMinutos(time);
    const aperturaMin = aMinutos(horarioConfig.apertura);
    const maxEntradaMin = aMinutos(maxHoraEntrada);

    if (entradaMin < aperturaMin || entradaMin > maxEntradaMin) {
      alert(
        `El horario de atención es de ${horarioConfig.apertura} a ${horarioConfig.cierre}. Para ${duracionHoras} ${
          duracionHoras === 1 ? 'hora' : 'horas'
        }, el último ingreso es a las ${maxHoraEntrada}.`
      );
      return;
    }

    const mesaSeleccionadaObj = mesasDisponibles.find(
      (m) => String(m.id) === String(selectedTable) || String(m.mesaId) === String(selectedTable)
    );
    const idMesaNumerico = Number(mesaSeleccionadaObj?.mesaId ?? selectedTable);

    if (Number(mesaSeleccionadaObj?.estadouso ?? 1) === 0) {
      alert(`La mesa ${selectedTable} se encuentra en mantenimiento.`);
      return;
    }

    if (Number(mesaSeleccionadaObj?.estadouso ?? 1) === 2) {
      alert(`La mesa ${selectedTable} se encuentra ocupada actualmente.`);
      return;
    }

    const reservasVigentesActuales = obtenerReservasConfirmadasVigentes();
    if (
      reservasVigentesActuales.some((r) => r.mesaId === idMesaNumerico) ||
      hayCruceHorario(idMesaNumerico, date, time, exitTime)
    ) {
      alert(
        `La mesa ${selectedTable} ya tiene una reserva vigente y no está disponible.`
      );
      return;
    }

    setGuardandoReserva(true);
    try {
      const idClienteNumerico = await resolverClienteId({
        esAdmin,
        nombreIngresado: nombreCliente,
        user
      });

      const idUsuarioNumerico = Number(user?.idusuario ?? user?.id ?? 1);
      const hoyISO = new Date().toISOString().slice(0, 10);

      const payloadBD = {
        cliente: idClienteNumerico,
        mesa: idMesaNumerico,
        fechareserva: date,
        horainicio: time,
        horafin: exitTime,
        cantidadpersonas: Number(mesaSeleccionadaObj?.capacity ?? 4),
        motivo: `${dish} (${duracionHoras} ${duracionHoras === 1 ? 'hora' : 'horas'}) - ${clienteFinal}`,
        tipopago: 'Pendiente',
        fechasistema: hoyISO,
        usuario: idUsuarioNumerico,
        estadoreserva: 1
      };

      const resumenReserva = {
        clientName: clienteFinal,
        registeredBy: user ? user.name : 'Sistema',
        date,
        time,
        startTime: time,
        endTime: exitTime,
        durationHours: duracionHoras,
        tableId: selectedTable,
        mesaId: idMesaNumerico,
        dish
      };

      setReservaPendiente({
        payloadBD,
        resumenReserva
      });
      setShowPayment(true);
    } catch (err) {
      alert(err?.message || 'Error al preparar la reserva.');
    } finally {
      setGuardandoReserva(false);
    }
  };

  const handleConfirmarPago = async (metodoPago = 'Efectivo') => {
    if (!reservaPendiente) return;

    const { payloadBD, resumenReserva } = reservaPendiente;
    const payloadFinal = {
      ...payloadBD,
      tipopago: metodoPago
    };

    const res = await fetch(API_RESERVAS, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payloadFinal)
    });

    const data = await res.json();

    if (!res.ok) {
      const primerErrorValidacion = data?.errors
        ? Object.values(data.errors).flat()[0]
        : null;
      throw new Error(primerErrorValidacion || data?.mensaje || 'No se pudo registrar la reserva.');
    }

    const registroGuardado = data?.data ?? {};
    const idCreado = registroGuardado.idreserva ?? null;
    setUltimaReservaId(idCreado);

    if (resumenReserva.mesaId) {
      await fetch(`${API_MESAS}/${resumenReserva.mesaId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({ estadouso: 3 })
      }).catch(() => {});
    }

    await sincronizarMesasYReservas();

    onAddReservation({
      id: idCreado ?? Date.now(),
      idreserva: idCreado,
      ...resumenReserva,
      date: registroGuardado.fechareserva ?? resumenReserva.date,
      time: registroGuardado.horainicio ?? resumenReserva.time,
      startTime: registroGuardado.horainicio ?? resumenReserva.startTime,
      endTime: registroGuardado.horafin ?? resumenReserva.endTime,
      paymentMethod: metodoPago
    });
  };

  const handlePaymentSuccess = () => {
    setSelectedTable('');
    setDate('');
    setTime('');
    setDuracionHoras(2);
    setDish('Plato para Reservar');
    setNombreCliente('');
    setReservaPendiente(null);
    setUltimaReservaId(null);
    setShowPayment(false);
  };

  if (showPayment) {
    return (
      <PaymentSection
        reservationId={ultimaReservaId}
        pendingReservation={reservaPendiente?.resumenReserva ?? null}
        onConfirmPayment={handleConfirmarPago}
        onBack={() => {
          setShowPayment(false);
        }}
        onSuccess={handlePaymentSuccess}
      />
    );
  }

  const reservasVigentesGlobales = obtenerReservasConfirmadasVigentes();

  return (
    <div className="container py-4">
      <h2 className="text-center mb-4">Reserva de Mesas</h2>

      <div className="row g-4">
        {/* Formulario de Reserva */}
        <div className="col-12 col-md-6">
          <div className="card shadow p-4">
            <h4 className="mb-3">📅 Nueva Reserva</h4>

            <div className="alert alert-light border py-2 px-3 small mb-3">
              🕒 <strong>Horario de atención:</strong> Domingo a Viernes de{' '}
              <strong>{horarioConfig.apertura}</strong> a{' '}
              <strong>{horarioConfig.cierre}</strong> (Sábados no atendemos).
              Último ingreso para {duracionHoras}{' '}
              {duracionHoras === 1 ? 'hora' : 'horas'}: <strong>{maxHoraEntrada}</strong>.
            </div>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">
                  {esAdmin ? 'Cliente (a nombre de)' : 'Cliente'}
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder={esAdmin ? 'Ingrese el nombre del cliente...' : ''}
                  value={esAdmin ? nombreCliente : user ? user.name : ''}
                  onChange={(e) => setNombreCliente(e.target.value)}
                  disabled={!esAdmin}
                  required={esAdmin}
                />
                {esAdmin && (
                  <div className="form-text">
                    Registrando como administrador ({user?.name || 'admin'}).
                  </div>
                )}
              </div>

              <div className="mb-3">
                <label className="form-label">⏱️ Duración de la reserva</label>
                <select
                  className="form-select"
                  value={duracionHoras}
                  onChange={handleDuracionChange}
                >
                  {[1, 2, 3, 4, 5].map((horas) => (
                    <option key={horas} value={horas}>
                      {horas} {horas === 1 ? 'hora' : 'horas'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-2 mb-3">
                <div className="col-12 col-sm-4">
                  <label className="form-label">Fecha (Dom–Vie)</label>
                  <input
                    type="date"
                    className="form-control"
                    value={date}
                    onChange={handleDateChange}
                    required
                  />
                </div>
                <div className="col-6 col-sm-4">
                  <label className="form-label">Hora entrada</label>
                  <input
                    type="time"
                    className="form-control"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  />
                </div>
                <div className="col-6 col-sm-4">
                  <label className="form-label">Hora salida</label>
                  <input
                    type="time"
                    className="form-control"
                    value={exitTime}
                    readOnly
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label">🍽️ Plato Destacado / Consumo previo</label>
                <select
                  className="form-select"
                  value={dish}
                  onChange={(e) => setDish(e.target.value)}
                >
                  <option value="Plato para Reservar">Plato para Reservar</option>
                  {platosMenu.map((plato) => (
                    <option key={plato.id ?? plato.nombre} value={plato.nombre}>
                      {plato.nombre}
                      {plato.precio ? ` — S/ ${Number(plato.precio).toFixed(2)}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Mesa Seleccionada:</label>
                <input
                  type="text"
                  className="form-control fw-bold text-success"
                  value={selectedTable || 'Ninguna mesa seleccionada'}
                  readOnly
                />
              </div>

              <button
                type="submit"
                className="btn btn-dark w-100 fw-bold"
                style={{ backgroundColor: '#4a2c2a', borderColor: '#4a2c2a' }}
                disabled={guardandoReserva}
              >
                {guardandoReserva
                  ? 'Preparando reserva...'
                  : `Continuar al pago de la reservación de ${selectedTable || 'la mesa'}`}
              </button>
            </form>
          </div>
        </div>

        {/* Selección visual de Mesas */}
        <div className="col-12 col-md-6">
          <div className="card shadow p-4">
            <h4 className="mb-3">Seleccionar Mesa</h4>
            <p className="small text-muted">Haz clic en una mesa disponible:</p>

            {loadingMesas && mesasDisponibles.length === 0 ? (
              <p className="text-muted small py-2">Cargando mesas...</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {mesasDisponibles.map((t) => {
                  const {
                    estadoActual,
                    esSeleccionable,
                    reservasVigentesMesa
                  } = evaluarEstadoMesa(t, reservasVigentesGlobales);

                  return (
                    <div
                      key={t.mesaId ?? t.id}
                      className={`p-3 border rounded d-flex justify-content-between align-items-center ${
                        selectedTable === t.id && esSeleccionable ? 'border-danger bg-light' : ''
                      }`}
                      style={{
                        cursor: esSeleccionable ? 'pointer' : 'not-allowed',
                        opacity: esSeleccionable ? 1 : 0.65
                      }}
                      onClick={() => {
                        if (esSeleccionable) {
                          setSelectedTable(t.id);
                        } else if (selectedTable === t.id) {
                          setSelectedTable('');
                        }
                      }}
                    >
                      <div>
                        <strong>{t.id}</strong>
                        <div className="small text-muted">Capacidad: {t.capacity} asientos</div>
                        {reservasVigentesMesa.length > 0 && (
                          <div className="small text-warning-emphasis mt-1">
                            {reservasVigentesMesa.map((r, idx) => (
                              <div key={r.idreserva ?? idx}>
                                📅 {r.fecha} ({r.horaInicio} - {r.horaFin})
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <span
                        className={`badge ${
                          estadoActual === 'Disponible'
                            ? 'bg-success'
                            : estadoActual === 'Reservada'
                            ? 'bg-warning text-dark'
                            : estadoActual === 'Ocupada'
                            ? 'bg-secondary'
                            : 'bg-danger'
                        }`}
                      >
                        {estadoActual}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

