import { useCallback, useEffect, useState } from 'react';
import { listarEventos } from '../api/eventosApi';
import { getErrorMessage } from '../utils/errores';

// Hook personalizado: carga (y busca) eventos y expone el estado de la petición
export default function useEventos(busqueda = '') {
  const [eventos, setEventos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const recargar = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setEventos(await listarEventos(busqueda));
    } catch (e) {
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [busqueda]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { eventos, loading, error, recargar };
}
