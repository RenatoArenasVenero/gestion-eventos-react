export default function AlertMessage({ tipo = 'danger', mensaje, onClose }) {
  if (!mensaje) return null;
  return (
    <div className={`alert alert-${tipo} d-flex justify-content-between align-items-start`} role="alert">
      <span>{mensaje}</span>
      {onClose && (
        <button type="button" className="btn-close" aria-label="Cerrar mensaje" onClick={onClose} />
      )}
    </div>
  );
}
