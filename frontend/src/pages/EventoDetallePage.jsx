import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { inscribirParticipante, listarInscritos, obtenerEvento } from '../api/eventosApi';
import { listarParticipantes } from '../api/participantesApi';
import { getErrorMessage } from '../utils/errores';
import { formatearFecha } from '../utils/formato';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';

export default function EventoDetallePage() {
  const { id } = useParams();
  const [evento, setEvento] = useState(null);
  const [inscritos, setInscritos] = useState([]);
  const [participantes, setParticipantes] = useState([]);
  const [seleccionado, setSeleccionado] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [errorInscripcion, setErrorInscripcion] = useState('');
  const [mensaje, setMensaje] = useState('');

  const cargar = useCallback(async () => {
    try {
      const [ev, ins, parts] = await Promise.all([obtenerEvento(id), listarInscritos(id), listarParticipantes()]);
      setEvento(ev);
      setInscritos(ins);
      setParticipantes(parts);
      setError('');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const inscribir = async (e) => {
    e.preventDefault();
    setErrorInscripcion('');
    setMensaje('');
    if (!seleccionado) {
      setErrorInscripcion('Selecciona un participante');
      return;
    }
    try {
      await inscribirParticipante(id, seleccionado);
      setSeleccionado('');
      setMensaje('Participante inscrito correctamente');
      await cargar();
    } catch (err) {
      setErrorInscripcion(getErrorMessage(err));
    }
  };

  if (loading) return <Loader />;
  if (error) {
    return (
      <>
        <AlertMessage mensaje={error} />
        <Link to="/">← Volver al listado</Link>
      </>
    );
  }

  const idsInscritos = inscritos.map((p) => p.id);
  const disponibles = participantes.filter((p) => !idsInscritos.includes(p.id));
  const lleno = evento.inscritos >= evento.cupo;

  return (
    <>
      <Link to="/">← Volver al listado</Link>
      <div className="card shadow-sm my-3">
        <div className="card-body">
          <span className="badge bg-primary mb-2">{evento.tipo}</span>
          <h1 className="h3">{evento.titulo}</h1>
          <p className="text-muted mb-1">{`${formatearFecha(evento.fecha)} · ${evento.hora}`}</p>
          <p className="mb-1">{`Lugar: ${evento.lugar}`}</p>
          <p className="mb-2">{`Cupo: ${evento.inscritos} / ${evento.cupo}`}</p>
          {evento.descripcion && <p>{evento.descripcion}</p>}
          <Link to={`/eventos/${evento.id}/editar`} className="btn btn-outline-secondary btn-sm">
            Editar evento
          </Link>
        </div>
      </div>

      <h2 className="h5">Inscribir participante</h2>
      <AlertMessage tipo="success" mensaje={mensaje} onClose={() => setMensaje('')} />
      <AlertMessage mensaje={errorInscripcion} onClose={() => setErrorInscripcion('')} />
      {lleno ? (
        <p className="text-danger">Cupo completo: ya no se pueden registrar más inscritos.</p>
      ) : (
        <form className="row g-2 mb-4" onSubmit={inscribir}>
          <div className="col-sm-8 col-md-6">
            <label htmlFor="participante" className="visually-hidden">
              Participante
            </label>
            <select
              id="participante"
              className="form-select"
              value={seleccionado}
              onChange={(e) => setSeleccionado(e.target.value)}
            >
              <option value="">Seleccionar participante...</option>
              {disponibles.map((p) => (
                <option key={p.id} value={String(p.id)}>
                  {`${p.nombres} ${p.apellidos}`}
                </option>
              ))}
            </select>
          </div>
          <div className="col-auto">
            <button type="submit" className="btn btn-primary">
              Inscribir
            </button>
          </div>
        </form>
      )}

      <h2 className="h5">Participantes inscritos</h2>
      {inscritos.length === 0 ? (
        <p className="text-muted">Aún no hay participantes inscritos.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-striped align-middle">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Tipo</th>
              </tr>
            </thead>
            <tbody>
              {inscritos.map((p) => (
                <tr key={p.id}>
                  <td>{`${p.nombres} ${p.apellidos}`}</td>
                  <td>{p.correo}</td>
                  <td>{p.tipo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
