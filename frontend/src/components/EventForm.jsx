import { useState } from 'react';
import FormField from './FormField';
import { TIPOS_EVENTO, validarEvento } from '../utils/validaciones';

const VACIO = { titulo: '', tipo: 'Conferencia', fecha: '', hora: '', lugar: '', cupo: '', descripcion: '' };

const desdeInicial = (inicial) => {
  if (!inicial) return VACIO;
  return {
    titulo: inicial.titulo || '',
    tipo: inicial.tipo || 'Conferencia',
    fecha: inicial.fecha || '',
    hora: inicial.hora || '',
    lugar: inicial.lugar || '',
    cupo: inicial.cupo !== undefined ? String(inicial.cupo) : '',
    descripcion: inicial.descripcion || '',
  };
};

export default function EventForm({ inicial, onSubmit, guardando = false, etiquetaBoton = 'Guardar evento' }) {
  const [valores, setValores] = useState(() => desdeInicial(inicial));
  const [errores, setErrores] = useState({});

  const cambiar = (e) => setValores((v) => ({ ...v, [e.target.name]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    const encontrados = validarEvento(valores);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    onSubmit({
      titulo: valores.titulo.trim(),
      tipo: valores.tipo,
      fecha: valores.fecha,
      hora: valores.hora,
      lugar: valores.lugar.trim(),
      cupo: Number(valores.cupo),
      descripcion: valores.descripcion.trim(),
    });
  };

  return (
    <form onSubmit={enviar} noValidate>
      <FormField id="titulo" label="Título" required value={valores.titulo} onChange={cambiar} error={errores.titulo} />
      <FormField id="tipo" label="Tipo de evento" as="select" options={TIPOS_EVENTO} value={valores.tipo} onChange={cambiar} />
      <div className="row">
        <div className="col-md-6">
          <FormField id="fecha" label="Fecha" type="date" required value={valores.fecha} onChange={cambiar} error={errores.fecha} />
        </div>
        <div className="col-md-6">
          <FormField id="hora" label="Hora" type="time" required value={valores.hora} onChange={cambiar} error={errores.hora} />
        </div>
      </div>
      <FormField id="lugar" label="Lugar" required value={valores.lugar} onChange={cambiar} error={errores.lugar} />
      <FormField id="cupo" label="Cupo máximo" type="number" min="1" required value={valores.cupo} onChange={cambiar} error={errores.cupo} />
      <FormField id="descripcion" label="Descripción" as="textarea" value={valores.descripcion} onChange={cambiar} />
      <button type="submit" className="btn btn-primary" disabled={guardando}>
        {guardando ? 'Guardando...' : etiquetaBoton}
      </button>
    </form>
  );
}
