import { Link } from 'react-router-dom';
import { formatearFecha } from '../utils/formato';

const BADGES = { Conferencia: 'bg-primary', Taller: 'bg-success', Seminario: 'bg-warning text-dark' };

export default function EventCard({ evento, onDelete }) {
  return (
    <div className="card h-100 shadow-sm">
      <div className="card-body">
        <span className={`badge ${BADGES[evento.tipo] || 'bg-secondary'} mb-2`}>{evento.tipo}</span>
        <h2 className="h5 card-title">{evento.titulo}</h2>
        <p className="card-text text-muted mb-1">{`${formatearFecha(evento.fecha)} · ${evento.hora}`}</p>
        <p className="card-text mb-1">{evento.lugar}</p>
        <p className="card-text small">{`Inscritos: ${evento.inscritos ?? 0} / ${evento.cupo}`}</p>
      </div>
      <div className="card-footer bg-white d-flex gap-2 flex-wrap">
        <Link className="btn btn-outline-primary btn-sm" to={`/eventos/${evento.id}`}>
          Ver detalle
        </Link>
        <Link className="btn btn-outline-secondary btn-sm" to={`/eventos/${evento.id}/editar`}>
          Editar
        </Link>
        <button
          type="button"
          className="btn btn-outline-danger btn-sm ms-auto"
          aria-label={`Eliminar evento ${evento.titulo}`}
          onClick={() => onDelete(evento)}
        >
          Eliminar
        </button>
      </div>
    </div>
  );
}
