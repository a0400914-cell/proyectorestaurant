import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_CLIENTES = 'http://localhost/idatrestaurant2025/public/api/clientes';

export default function Login({ onLogin, user }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('cliente');
  const [errorMsg, setErrorMsg] = useState('');
  const [validando, setValidando] = useState(false);
  const navigate = useNavigate();

  // Redirigir si ya existe sesión activa
  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/reservations');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const correoLimpio = email.trim();
    if (!correoLimpio || validando) return;

    setErrorMsg('');

    if (role === 'admin') {
      const loggedAdmin = {
        name: correoLimpio.split('@')[0],
        email: correoLimpio,
        role: 'admin'
      };
      onLogin(loggedAdmin);
      navigate('/admin');
      return;
    }

    setValidando(true);
    try {
      const res = await fetch(API_CLIENTES, {
        headers: { Accept: 'application/json' }
      });

      if (!res.ok) {
        throw new Error('No se pudo verificar el correo con el servidor de clientes.');
      }

      const raw = await res.json();
      const listaClientes = Array.isArray(raw) ? raw : raw?.data || [];

      const clienteEncontrado = listaClientes.find(
        (c) => String(c.correo || '').trim().toLowerCase() === correoLimpio.toLowerCase()
      );

      if (!clienteEncontrado) {
        setErrorMsg(
          'Estimado cliente, aún no se encuentra registrado en nuestro sistema. Por favor, solicite su registro por única vez al administrador para poder disfrutar de todas sus futuras reservas.'
        );
        return;
      }

      const loggedClient = {
        idcliente: Number(clienteEncontrado.idcliente ?? clienteEncontrado.id),
        name: clienteEncontrado.nombres || correoLimpio.split('@')[0],
        nombres: clienteEncontrado.nombres || '',
        dni: clienteEncontrado.dni || '',
        telefono: clienteEncontrado.telefono || '',
        email: clienteEncontrado.correo || correoLimpio,
        role: 'cliente'
      };

      onLogin(loggedClient);
      navigate('/reservations');
    } catch (err) {
      setErrorMsg(err?.message || 'Error al validar el correo del cliente.');
    } finally {
      setValidando(false);
    }
  };

  return (
    <div
      className="d-flex flex-column justify-content-center align-items-center min-vh-100"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.72)), url('/image/ambiente1.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        padding: '2.5rem 1rem'
      }}
    >
      {/* Encabezado visible sobre la tarjeta en color crema */}
      <div className="text-center mb-4" style={{ position: 'relative', zIndex: 2 }}>
        <h1
          className="fw-bold display-5 mb-2"
          style={{
            color: '#F5E6C8',
            textShadow: '0 3px 12px rgba(0, 0, 0, 0.9)',
            letterSpacing: '1px'
          }}
        >
          Restaurante Sabor &amp; Estilo
        </h1>
        <div
          style={{
            width: '100px',
            height: '3px',
            backgroundColor: '#F5E6C8',
            margin: '0 auto',
            borderRadius: '2px',
            opacity: 0.9
          }}
        />
      </div>

      {/* Tarjeta de inicio de sesión */}
      <div
        className="card p-4 shadow-lg border-0 rounded-4"
        style={{
          maxWidth: '420px',
          width: '100%',
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)'
        }}
      >
        <div className="text-center mb-3">
          <span className="fs-1">🍽️</span>
          <h3 className="fw-bold mt-2 mb-1" style={{ color: '#8B4513' }}>
            Bienvenido
          </h3>
          <p className="text-muted small">Ingresa tu cuenta para gestionar tus reservas</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label text-dark small fw-semibold">
              Correo Electrónico
            </label>
            <input
              type="email"
              className="form-control form-control-lg fs-6"
              placeholder="ejemplo@correo.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              required
            />
          </div>

          <div className="mb-4">
            <label className="form-label text-dark small fw-semibold">
              Tipo de Usuario
            </label>
            <select
              className="form-select form-select-lg fs-6"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
            >
              <option value="cliente">Cliente</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          {errorMsg && (
            <div
              className="alert alert-warning border-warning-subtle py-2 px-3 small mb-3"
              style={{ color: '#6b3e11', backgroundColor: '#fff8eb' }}
              role="alert"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-warning w-100 fw-bold py-2 shadow-sm fs-6"
            disabled={validando}
          >
            {validando ? 'Verificando correo...' : 'Ingresar al Sistema'}
          </button>
        </form>
      </div>
    </div>
  );
}