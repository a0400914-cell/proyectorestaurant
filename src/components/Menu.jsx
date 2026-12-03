import React, { useEffect, useState } from 'react';

const API_PLATOS = 'http://localhost/idatrestaurant2025/public/api/platos';

export default function Menu() {
  const [platos, setPlatos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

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

  useEffect(() => {
    fetch(API_PLATOS)
      .then((res) => {
        if (!res.ok) throw new Error('Error al consultar /api/platos en Laravel');
        return res.json();
      })
      .then((data) => {
        const activos = data.filter((p) => Number(p.estadoplato) === 1);
        setPlatos(activos);
        setCargando(false);
      })
      .catch((err) => {
        setError(err.message);
        setCargando(false);
      });
  }, []);

  if (cargando) return <p className="text-center py-5">Cargando carta desde MySQL...</p>;
  if (error) return <div className="alert alert-danger my-4">{error}</div>;

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <h2 className="display-6 fw-bold">Nuestra Carta y Especialidades</h2>
        <p className="text-muted">Sabor & Estilo — Gastronomía de Alto Nivel</p>
      </div>

      <div className="row g-4">
        {platos.map((plato) => (
          <div key={plato.idplato} className="col-12 col-md-6 col-lg-3">
            <div className="card shadow-sm h-100 overflow-hidden border-0">
              <div style={{ height: '180px', overflow: 'hidden' }}>
                <img
                  src={obtenerImagen(plato.nombreplato)}
                  alt={plato.nombreplato}
                  className="w-100 h-100"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div className="card-body p-3">
                <span className="badge bg-secondary mb-2">{plato.categoria}</span>
                <h5 className="card-title mb-1 fw-bold">{plato.nombreplato}</h5>
                <h5 className="fw-bold text-dark mt-2 mb-1">
                  S/ {formatearPrecio(plato.precio)}
                </h5>
                <span className="badge bg-success-subtle text-success border border-success-subtle mt-2">
                  Disponible en carta
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}