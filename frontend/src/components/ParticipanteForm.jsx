import { useState } from 'react';
import FormField from './FormField';
import { TIPOS_PARTICIPANTE, validarParticipante } from '../utils/validaciones';

const VACIO = { nombres: '', apellidos: '', correo: '', tipo: 'Estudiante' };

// onSubmit debe devolver (una promesa de) true si el registro fue exitoso, para limpiar el formulario
export default function ParticipanteForm({ onSubmit, guardando = false }) {
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState({});

  const cambiar = (e) => setValores((v) => ({ ...v, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validarParticipante(valores);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;
    const ok = await onSubmit({
      nombres: valores.nombres.trim(),
      apellidos: valores.apellidos.trim(),
      correo: valores.correo.trim(),
      tipo: valores.tipo,
    });
    if (ok) setValores(VACIO);
  };

  return (
    <form onSubmit={enviar} noValidate>
      <FormField id="nombres" label="Nombres" required value={valores.nombres} onChange={cambiar} error={errores.nombres} />
      <FormField id="apellidos" label="Apellidos" required value={valores.apellidos} onChange={cambiar} error={errores.apellidos} />
      <FormField id="correo" label="Correo electrónico" type="email" required value={valores.correo} onChange={cambiar} error={errores.correo} />
      <FormField id="tipo" label="Tipo de participante" as="select" options={TIPOS_PARTICIPANTE} value={valores.tipo} onChange={cambiar} />
      <button type="submit" className="btn btn-primary" disabled={guardando}>
        {guardando ? 'Guardando...' : 'Registrar participante'}
      </button>
    </form>
  );
}
