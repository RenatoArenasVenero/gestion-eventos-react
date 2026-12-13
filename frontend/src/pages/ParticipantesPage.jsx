import { useCallback, useEffect, useState } from 'react';
import { crearParticipante, listarParticipantes } from '../api/participantesApi';
import { getErrorMessage } from '../utils/errores';
import ParticipanteForm from '../components/ParticipanteForm';
import Loader from '../components/Loader';
import AlertMessage from '../components/AlertMessage';

export default function ParticipantesPage() {
  const [participantes, setParticipantes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [errorForm, setErrorForm] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setParticipantes(await listarParticipantes());
      setError('');
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const registrar = async (datos) => {
    setGuardando(true);
    setErrorForm('');
    setMensaje('');
    try {
      await crearParticipante(datos);
      setMensaje('Participante registrado correctamente');
      await cargar();
      return true;
    } catch (e) {
      setErrorForm(getErrorMessage(e));
      return false;
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <h1 className="h3 mb-3">Participantes</h1>
      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h2 className="h5">Registrar participante</h2>
              <AlertMessage tipo="success" mensaje={mensaje} onClose={() => setMensaje('')} />
              <AlertMessage mensaje={errorForm} onClose={() => setErrorForm('')} />
              <ParticipanteForm onSubmit={registrar} guardando={guardando} />
            </div>
          </div>
        </div>
        <div className="col-lg-8">
          {loading && <Loader texto="Cargando participantes..." />}
          {!loading && error && <AlertMessage mensaje={error} />}
          {!loading && !error && participantes.length === 0 && (
            <p className="text-muted">Aún no hay participantes registrados.</p>
          )}
          {!loading && !error && participantes.length > 0 && (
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
                  {participantes.map((p) => (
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
        </div>
      </div>
    </>
  );
}
