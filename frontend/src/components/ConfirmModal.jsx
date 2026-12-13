export default function ConfirmModal({
  show,
  titulo,
  mensaje,
  onConfirm,
  onCancel,
  confirmLabel = 'Eliminar',
}) {
  if (!show) return null;
  return (
    <>
      <div className="modal-backdrop-custom" onClick={onCancel} />
      <div className="modal-custom" role="dialog" aria-modal="true" aria-labelledby="confirm-titulo">
        <div className="card shadow" style={{ maxWidth: 440, width: '100%' }}>
          <div className="card-body">
            <h2 id="confirm-titulo" className="h5">
              {titulo}
            </h2>
            <p className="text-muted">{mensaje}</p>
            <div className="d-flex justify-content-end gap-2">
              <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
                Cancelar
              </button>
              <button type="button" className="btn btn-danger" onClick={onConfirm}>
                {confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
