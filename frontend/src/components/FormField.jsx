// Campo de formulario reutilizable: input, textarea o select con etiqueta y mensaje de error
export default function FormField({ id, label, error, required = false, as = 'input', options = [], ...props }) {
  const clase = `${as === 'select' ? 'form-select' : 'form-control'}${error ? ' is-invalid' : ''}`;
  const comunes = {
    id,
    name: id,
    className: clase,
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? `${id}-error` : undefined,
    ...props,
  };

  let control;
  if (as === 'textarea') {
    control = <textarea rows={3} {...comunes} />;
  } else if (as === 'select') {
    control = (
      <select {...comunes}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  } else {
    control = <input {...comunes} />;
  }

  return (
    <div className="mb-3">
      <label htmlFor={id} className={`form-label${required ? ' campo-requerido' : ''}`}>
        {label}
      </label>
      {control}
      {error && (
        <div id={`${id}-error`} className="invalid-feedback">
          {error}
        </div>
      )}
    </div>
  );
}
