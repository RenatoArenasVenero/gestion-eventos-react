export default function Loader({ texto = 'Cargando...' }) {
  return (
    <div className="text-center py-5" role="status">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <p className="mt-2 text-muted mb-0">{texto}</p>
    </div>
  );
}
