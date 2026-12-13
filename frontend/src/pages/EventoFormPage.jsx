import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { actualizarEvento, crearEvento, obtenerEvento } from '../api/eventosApi';
import { getErrorMessage } from '../utils/errores';
import EventForm from '../components/EventForm';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';

export default function EventoFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editando = Boolean(id);

  const [evento, setEvento] = useState(null);
  const [cargando, setCargando] = useState(editando);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!editando) return;
    obtenerEvento(id)
      .then(setEvento)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setCargando(false));
  }, [id, editando]);

  const guardar = async (datos) => {
    setGuardando(true);
    setError('');
    try {
      if (editando) {
        await actualizarEvento(id, datos);
      } else {
        await crearEvento(datos);
      }
      navigate('/', {
        state: { mensaje: editando ? 'Evento actualizado correctamente' : 'Evento registrado correctamente' },
      });
    } catch (e) {
      setError(getErrorMessage(e));
      setGuardando(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-lg-8">
        <h1 className="h3 mb-3">{editando ? 'Editar evento' : 'Registrar evento'}</h1>
        <AlertMessage mensaje={error} />
        {cargando && <Loader />}
        {!cargando && (!editando || evento) && (
          <div className="card shadow-sm">
            <div className="card-body">
              <EventForm
                inicial={evento}
                onSubmit={guardar}
                guardando={guardando}
                etiquetaBoton={editando ? 'Guardar cambios' : 'Guardar evento'}
              />
            </div>
          </div>
        )}
        <Link to="/" className="d-inline-block mt-3">
          ← Volver al listado
        </Link>
      </div>
    </div>
  );
}
