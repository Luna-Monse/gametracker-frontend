import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [juegos, setJuegos] = useState([]);
  const [nuevoJuego, setNuevoJuego] = useState({
    titulo: '',
    plataforma: '',
    genero: '',
    puntuacion: 0,
    horasJugadas: 0,
    completado: false
  });
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  // Cargar juegos al iniciar
  useEffect(() => {
    cargarJuegos();
  }, []);

  const cargarJuegos = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/juegos');
      const data = await response.json();
      setJuegos(data);
    } catch (error) {
      console.error('Error al cargar juegos:', error);
    }
  };

  const agregarJuego = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/juegos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevoJuego)
      });
      const juegoCreado = await response.json();
      setJuegos([juegoCreado, ...juegos]);
      setNuevoJuego({
        titulo: '',
        plataforma: '',
        genero: '',
        puntuacion: 0,
        horasJugadas: 0,
        completado: false
      });
      setMostrarFormulario(false);
    } catch (error) {
      console.error('Error al agregar juego:', error);
    }
  };

  const marcarCompletado = async (id, completado) => {
    try {
      await fetch(`http://localhost:5000/api/juegos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completado: !completado })
      });
      cargarJuegos();
    } catch (error) {
      console.error('Error al actualizar juego:', error);
    }
  };

  const eliminarJuego = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este juego?')) {
      try {
        await fetch(`http://localhost:5000/api/juegos/${id}`, {
          method: 'DELETE'
        });
        setJuegos(juegos.filter(j => j._id !== id));
      } catch (error) {
        console.error('Error al eliminar juego:', error);
      }
    }
  };

  const renderEstrellas = (puntuacion) => {
    return '⭐'.repeat(puntuacion) + '☆'.repeat(5 - puntuacion);
  };

  return (
    <div className="App">
      <header className="header">
        <h1>🎮 GameTracker</h1>
        <p>Tu biblioteca personal de videojuegos</p>
      </header>

      <div className="container">
        <div className="top-bar">
          <h2>Mi Biblioteca ({juegos.length} juegos)</h2>
          <button 
            className="btn-primary"
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
          >
            {mostrarFormulario ? '✕ Cancelar' : '+ Agregar Juego'}
          </button>
        </div>

        {mostrarFormulario && (
          <form className="formulario" onSubmit={agregarJuego}>
            <input
              type="text"
              placeholder="Título del juego"
              value={nuevoJuego.titulo}
              onChange={(e) => setNuevoJuego({...nuevoJuego, titulo: e.target.value})}
              required
            />
            <input
              type="text"
              placeholder="Plataforma (PS5, PC, Xbox...)"
              value={nuevoJuego.plataforma}
              onChange={(e) => setNuevoJuego({...nuevoJuego, plataforma: e.target.value})}
            />
            <input
              type="text"
              placeholder="Género (Acción, RPG, Aventura...)"
              value={nuevoJuego.genero}
              onChange={(e) => setNuevoJuego({...nuevoJuego, genero: e.target.value})}
            />
            <div className="input-group">
              <label>Puntuación: {nuevoJuego.puntuacion} ⭐</label>
              <input
                type="range"
                min="0"
                max="5"
                value={nuevoJuego.puntuacion}
                onChange={(e) => setNuevoJuego({...nuevoJuego, puntuacion: parseInt(e.target.value)})}
              />
            </div>
            <input
              type="number"
              placeholder="Horas jugadas"
              value={nuevoJuego.horasJugadas}
              onChange={(e) => setNuevoJuego({...nuevoJuego, horasJugadas: parseInt(e.target.value)})}
              min="0"
            />
            <button type="submit" className="btn-primary">Guardar Juego</button>
          </form>
        )}

        <div className="juegos-grid">
          {juegos.length === 0 ? (
            <div className="empty-state">
              <p>📦 No hay juegos en tu biblioteca</p>
              <p>¡Agrega tu primer juego!</p>
            </div>
          ) : (
            juegos.map(juego => (
              <div key={juego._id} className={`juego-card ${juego.completado ? 'completado' : ''}`}>
                <div className="juego-header">
                  <h3>{juego.titulo}</h3>
                  <button 
                    className="btn-delete"
                    onClick={() => eliminarJuego(juego._id)}
                  >
                    🗑️
                  </button>
                </div>
                
                <div className="juego-info">
                  {juego.plataforma && <span className="tag">🎮 {juego.plataforma}</span>}
                  {juego.genero && <span className="tag">🎯 {juego.genero}</span>}
                </div>

                <div className="juego-stats">
                  <div className="stat">
                    <span className="label">Puntuación:</span>
                    <span className="value">{renderEstrellas(juego.puntuacion)}</span>
                  </div>
                  <div className="stat">
                    <span className="label">Horas jugadas:</span>
                    <span className="value">{juego.horasJugadas}h</span>
                  </div>
                </div>

                <button 
                  className={`btn-completado ${juego.completado ? 'activo' : ''}`}
                  onClick={() => marcarCompletado(juego._id, juego.completado)}
                >
                  {juego.completado ? '✓ Completado' : 'Marcar como completado'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;