import React, { useEffect, useState } from 'react';
import PaymentSection from './PaymentSection';

const API_MESAS = 'http://localhost/idatrestaurant2025/public/api/mesas';
const API_PLATOS = 'http://localhost/idatrestaurant2025/public/api/platos';
const API_HORARIOS = 'http://localhost/idatrestaurant2025/public/api/horarios';
const API_RESERVAS = 'http://localhost/idatrestaurant2025/public/api/reservas';
const API_CLIENTES = 'http://localhost/idatrestaurant2025/public/api/clientes';

const HORARIO_DEFECTO = {
  apertura: '08:00',
  cierre: '02:00', // 02:00 AM del día siguiente
  findesemana: 0
};

const normalizarHora = (valor, fallback) => {
  if (!valor || typeof valor !== 'string') return fallback;
  return valor.slice(0, 5); // "08:00:00" -> "08:00"
};

const aMinutos = (horaStr) => {
  if (!horaStr || !horaStr.includes(':')) return 0;
  const [h, m] = horaStr.split(':').map(Number);
  return h * 60 + m;
};

// Convierte una hora a línea continua considerando que la madrugada (00:00 - apertura) pertenece al mismo turno nocturno
const aMinutosTurno = (horaStr, aperturaStr = '08:00') => {
  const min = aMinutos(horaStr);
  const minAp = aMinutos(aperturaStr);
  return min < minAp ? min + 24 * 60 : min;
};

const deMinutosAHora = (totalMinutos) => {
  const minutosDia = ((totalMinutos % (24 * 60)) + 24 * 60) % (24 * 60);
  const hh = String(Math.floor(minutosDia / 60)).padStart(2, '0');
  const mm = String(minutosDia % 60).padStart(2, '0');
  return `${hh}:${mm}`;
};

const estadoUsoATexto = (estadoNum) => {
  const num = Number(estadoNum);
  if (num === 2) return 'Ocupada';
  if (num === 3) return 'Reservada';
  if (num === 0) return 'Mantenimiento';
  return 'Disponible';
};

const esSabado = (fechaStr) => {
  if (!fechaStr) return false;
  const [y, m, d] = fechaStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay() === 6;
};

const calcularHoraSalida = (horaEntrada, horaApertura, horaCierre, horasExtra = 2) => {
  if (!horaEntrada || !horaEntrada.includes(':')) return '';
  const inicioCont = aMinutosTurno(horaEntrada, horaApertura || '08:00');
  const cierreCont = aMinutosTurno(horaCierre || '02:00', horaApertura || '08:00');
  const totalMinutos = inicioCont + horasExtra * 60;
  return deMinutosAHora(Math.min(totalMinutos, cierreCont));
};

// Calcula la última hora de ingreso permitida antes del cierre (02:00 AM del día siguiente)
const calcularMaxHoraEntrada = (horaApertura, horaCierre, duracionHoras = 2) => {
  const minApertura = aMinutos(horaApertura || '08:00');
  const maxCierre = aMinutosTurno(horaCierre || '02:00', horaApertura || '08:00');
  const margenMinutos = Math.max(duracionHoras, 1) * 60;
  const limite = Math.max(minApertura, maxCierre - margenMinutos);
  return deMinutosAHora(limite);
};

// Busca el cliente en MySQL; si no existe aún, lo crea automáticamente y devuelve su idcliente
const resolverClienteId = async ({ esAdmin, nombreIngresado, user }) => {
  if (!esAdmin && user?.idcliente && Number(user.idcliente) > 0) {
    return Number(user.idcliente);
  }
  if (!esAdmin && user?.cliente_id && Number(user.cliente_id) > 0) {
    return Number(user.cliente_id);
  }

  const nombreObjetivo = (
    esAdmin
      ? nombreIngresado
      : user?.nombres || user?.name || user?.username || 'Cliente Web'
  ).trim();

  const dniObjetivo = (esAdmin ? '' : user?.dni || '').trim();
  const telefonoObjetivo = (
    esAdmin ? '999999999' : user?.telefono || user?.phone || '999999999'
  ).trim();
  const correoObjetivo = (
    esAdmin
      ? `${nombreObjetivo.toLowerCase().replace(/[^a-z0-9]/g, '') || 'cliente'}@saboryestilo.com`
      : user?.correo ||
        user?.email ||
        `${nombreObjetivo.toLowerCase().replace(/[^a-z0-9]/g, '') || 'cliente'}@saboryestilo.com`
  ).trim();

  const resLista = await fetch(API_CLIENTES, {
    headers: { Accept: 'application/json' }
  });
  if (!resLista.ok) {
    throw new Error('No se pudo consultar la lista de clientes en el servidor.');
  }

  const clientes = await resLista.json();
  const listaSegura = Array.isArray(clientes) ? clientes : clientes?.data || [];

  const nombreNorm = nombreObjetivo.toLowerCase();
  const correoNorm = correoObjetivo.toLowerCase();

  const encontrado = listaSegura.find((c) => {
    const dbNombre = String(c.nombres || '').trim().toLowerCase();
    const dbCorreo = String(c.correo || '').trim().toLowerCase();
    const dbDni = String(c.dni || '').trim();

    if (dniObjetivo && dbDni === dniObjetivo) return true;
    if (!esAdmin && correoNorm && dbCorreo === correoNorm) return true;
    if (nombreNorm && dbNombre === nombreNorm) return true;
    return false;
  });

  if (encontrado?.idcliente) {
    return Number(encontrado.idcliente);
  }

  const dniGenerado =
    dniObjetivo && dniObjetivo.length <= 8
      ? dniObjetivo
      : String(Math.floor(10000000 + Math.random() * 89999999));

  const resCrear = await fetch(API_CLIENTES, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json'
    },
    body: JSON.stringify({
      dni: dniGenerado,
      nombres: nombreObjetivo,
      telefono: telefonoObjetivo.slice(0, 20),
      correo: correoObjetivo.slice(0, 100),
      estadocliente: 1
    })
  });

  const dataCrear = await resCrear.json();
  if (!resCrear.ok) {
    throw new Error(
      dataCrear?.mensaje || 'No se pudo registrar automáticamente el perfil de cliente.'
    );
  }

  const nuevoId =
    dataCrear?.idcliente ??
    dataCrear?.data?.idcliente ??
    dataCrear?.cliente?.idcliente ??
    dataCrear?.id ??
    null;

  if (nuevoId) {
    return Number(nuevoId);
  }

  const resRecarga = await fetch(API_CLIENTES, { headers: { Accept: 'application/json' } });
  const listaRecargada = await resRecarga.json();
  const arrayRecargado = Array.isArray(listaRecargada)
    ? listaRecargada
    : listaRecargada?.data || [];

  const creado = arrayRecargado.find(
    (c) =>
      String(c.dni || '') === dniGenerado ||
      String(c.nombres || '').trim().toLowerCase() === nombreNorm
  );

  if (!creado?.idcliente) {
    throw new Error('El cliente se creó, pero no se pudo obtener su ID de cliente.');
  }

  return Number(creado.idcliente);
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

  const exitTime = calcularHoraSalida(
    time,
    horarioConfig.apertura,
    horarioConfig.cierre,
    duracionHoras
  );

  const cargarMesas = async () => {
    setLoadingMesas(true);
    try {
      const res = await fetch(API_MESAS);
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data)) return;

      const mapeadas = data.map((m) => ({
        id: m.nombremessa || m.idmesa,
        mesaId: m.idmesa,
        capacity: Number(m.cantidadsillas ?? 4),
        status: estadoUsoATexto(m.estadouso)
      }));

      setMesasDisponibles(mapeadas);
    } catch {
      // Si falla la red, mantiene la prop tables recibida
    } finally {
      setLoadingMesas(false);
    }
  };

  const cargarReservas = async () => {
    try {
      const res = await fetch(API_RESERVAS);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        setReservasRegistradas(data);
      }
    } catch {
      // Si falla la red, usa existingReservations como respaldo
    }
  };

  useEffect(() => {
    let active = true;

    const fetchHorario = async () => {
      try {
        const res = await fetch(API_HORARIOS);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;

        const registro = Array.isArray(data) ? data[0] : data;
        if (!registro) return;

        setHorarioConfig({
          apertura: normalizarHora(registro.apertura, HORARIO_DEFECTO.apertura),
          // Mantiene el cierre nocturno a las 02:00 AM del día siguiente
          cierre: HORARIO_DEFECTO.cierre,
          findesemana: Number(registro.findesemana ?? HORARIO_DEFECTO.findesemana)
        });
      } catch {
        // Mantiene HORARIO_DEFECTO si falla la conexión
      }
    };

    fetchHorario();
    cargarMesas();
    cargarReservas();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchPlatos = async () => {
      try {
        const res = await fetch(API_PLATOS);
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !Array.isArray(data)) return;

        const lista = data
          .filter((p) => Number(p.estadoplato ?? 1) === 1)
          .map((p) => ({
            id: p.idplato,
            nombre: p.nombreplato,
            precio: p.precio
          }));

        setPlatosMenu(lista);
      } catch {
        // Si falla la red, no rompe el selector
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

    if (
      time &&
      aMinutosTurno(time, horarioConfig.apertura) >
        aMinutosTurno(nuevoMaximo, horarioConfig.apertura)
    ) {
      alert(
        `Con una duración de ${nuevasHoras} ${
          nuevasHoras === 1 ? 'hora' : 'horas'
        }, la última hora de ingreso es ${nuevoMaximo} (cierre a las ${horarioConfig.cierre} del día siguiente).`
      );
      setTime('');
    }
  };

  const hayCruceHorario = (idMesaNum, fechaSel, horaIniStr, horaFinStr) => {
    const inicioNuevo = aMinutosTurno(
      normalizarHora(horaIniStr, '00:00'),
      horarioConfig.apertura
    );
    const finNuevo = aMinutosTurno(
      normalizarHora(horaFinStr, '00:00'),
      horarioConfig.apertura
    );

    const todas = [
      ...reservasRegistradas.map((r) => ({
        mesaId: Number(r.mesa),
        fecha: String(r.fechareserva || '').slice(0, 10),
        ini: aMinutosTurno(
          normalizarHora(r.horainicio, '00:00'),
          horarioConfig.apertura
        ),
        fin: aMinutosTurno(
          normalizarHora(r.horafin || r.horainicio, '00:00'),
          horarioConfig.apertura
        )
      })),
      ...(Array.isArray(existingReservations)
        ? existingReservations.map((r) => ({
            mesaId: Number(r.mesaId ?? r.mesa ?? 0),
            fecha: String(r.fechareserva || r.date || '').slice(0, 10),
            ini: aMinutosTurno(
              normalizarHora(r.horainicio || r.startTime || r.time, '00:00'),
              horarioConfig.apertura
            ),
            fin: aMinutosTurno(
              normalizarHora(r.horafin || r.endTime || r.time, '00:00'),
              horarioConfig.apertura
            )
          }))
        : [])
    ];

    return todas.some(
      (item) =>
        item.mesaId === idMesaNum &&
        item.fecha === fechaSel &&
        inicioNuevo < item.fin &&
        finNuevo > item.ini
    );
  };

  // Prepara la reserva pendiente y pasa a pago SIN guardar en BD ni bloquear la mesa aún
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

    const entradaCont = aMinutosTurno(time, horarioConfig.apertura);
    const aperturaCont = aMinutos(horarioConfig.apertura);
    const maxEntradaCont = aMinutosTurno(maxHoraEntrada, horarioConfig.apertura);

    if (entradaCont < aperturaCont || entradaCont > maxEntradaCont) {
      alert(
        `El horario de atención es de ${horarioConfig.apertura} a ${horarioConfig.cierre} (día siguiente). Para ${duracionHoras} ${
          duracionHoras === 1 ? 'hora' : 'horas'
        }, el último ingreso es a las ${maxHoraEntrada}.`
      );
      return;
    }

    const mesaSeleccionadaObj = mesasDisponibles.find(
      (m) => String(m.id) === String(selectedTable) || String(m.mesaId) === String(selectedTable)
    );
    const idMesaNumerico = Number(mesaSeleccionadaObj?.mesaId ?? selectedTable);

    if (hayCruceHorario(idMesaNumerico, date, time, exitTime)) {
      alert(
        `La mesa ${selectedTable} ya tiene una reserva en el rango de ${time} a ${exitTime} para la fecha ${date}.`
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

  // Se ejecuta solo cuando el usuario confirma el pago en PaymentSection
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
      await cargarMesas();
    }

    await cargarReservas();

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
              <strong>{horarioConfig.cierre} (día siguiente)</strong> (Sábados no atendemos).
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
                {mesasDisponibles.map((t) => (
                  <div
                    key={t.mesaId ?? t.id}
                    className={`p-3 border rounded d-flex justify-content-between align-items-center ${
                      selectedTable === t.id ? 'border-danger bg-light' : ''
                    }`}
                    style={{
                      cursor: t.status === 'Disponible' ? 'pointer' : 'not-allowed',
                      opacity: t.status === 'Disponible' ? 1 : 0.6
                    }}
                    onClick={() => {
                      if (t.status === 'Disponible') setSelectedTable(t.id);
                    }}
                  >
                    <div>
                      <strong>{t.id}</strong>
                      <div className="small text-muted">Capacidad: {t.capacity} asientos</div>
                    </div>
                    <span
                      className={`badge ${
                        t.status === 'Disponible'
                          ? 'bg-success'
                          : t.status === 'Reservada'
                          ? 'bg-warning text-dark'
                          : 'bg-danger'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}