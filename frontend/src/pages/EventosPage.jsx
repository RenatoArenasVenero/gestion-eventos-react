import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useEventos from '../hooks/useEventos';
import { eliminarEvento } from '../api/eventosApi';
import { getErrorMessage } from '../utils/errores';
import SearchBar from '../components/SearchBar';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';
import ConfirmModal from '../components/ConfirmModal';

export default function EventosPage() {
  const location = useLocation();
  const [busqueda, setBusqueda] = useState('');
  const { eventos, loading, error, recargar } = useEventos(busqueda);
  const [mensaje, setMensaje] = useState((location.state && location.state.mensaje) || '');
  const [errorEliminar, setErrorEliminar] = useState('');
  const [aEliminar, setAEliminar] = useState(null);

  const confirmarEliminar = async () => {
    const evento = aEliminar;
    setAEliminar(null);
    setErrorEliminar('');
    try {
      await eliminarEvento(evento.id);
      setMensaje('Evento eliminado correctamente');
      await recargar();
    } catch (e) {
      setErrorEliminar(getErrorMessage(e));
    }
  };

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h1 className="h3 mb-0">Eventos académicos</h1>
        <Link to="/eventos/nuevo" className="btn btn-primary">
          + Registrar evento
        </Link>
      </div>

      <SearchBar onSearch={setBusqueda} />

      <AlertMessage tipo="success" mensaje={mensaje} onClose={() => setMensaje('')} />
      <AlertMessage mensaje={errorEliminar} onClose={() => setErrorEliminar('')} />

      {loading && <Loader texto="Cargando eventos..." />}
      {!loading && error && <AlertMessage mensaje={error} />}
      {!loading && !error && eventos.length === 0 && (
        <p className="text-center text-muted py-4">No se encontraron eventos.</p>
      )}
      {!loading && !error && eventos.length > 0 && (
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {eventos.map((evento) => (
            <div className="col" key={evento.id}>
              <EventCard evento={evento} onDelete={setAEliminar} />
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        show={Boolean(aEliminar)}
        titulo="Eliminar evento"
        mensaje={aEliminar ? `¿Seguro que deseas eliminar "${aEliminar.titulo}"? Esta acción no se puede deshacer.` : ''}
        onConfirm={confirmarEliminar}
        onCancel={() => setAEliminar(null)}
      />
    </>
  );
}
