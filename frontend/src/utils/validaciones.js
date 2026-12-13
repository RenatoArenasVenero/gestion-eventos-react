export const TIPOS_EVENTO = ['Conferencia', 'Taller', 'Seminario'];
export const TIPOS_PARTICIPANTE = ['Estudiante', 'Docente'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarEvento(v) {
  const errores = {};
  if (!v.titulo || v.titulo.trim().length < 3) errores.titulo = 'El título es obligatorio (mínimo 3 caracteres)';
  if (!v.fecha) errores.fecha = 'La fecha es obligatoria';
  if (!v.hora) errores.hora = 'La hora es obligatoria';
  if (!v.lugar || !v.lugar.trim()) errores.lugar = 'El lugar es obligatorio';
  const cupo = Number(v.cupo);
  if (v.cupo === '' || v.cupo === undefined || !Number.isInteger(cupo) || cupo <= 0) {
    errores.cupo = 'El cupo debe ser un número entero mayor que 0';
  }
  return errores;
}

export function validarParticipante(v) {
  const errores = {};
  if (!v.nombres || !v.nombres.trim()) errores.nombres = 'Los nombres son obligatorios';
  if (!v.apellidos || !v.apellidos.trim()) errores.apellidos = 'Los apellidos son obligatorios';
  if (!v.correo || !EMAIL_RE.test(v.correo.trim())) errores.correo = 'Ingresa un correo válido';
  return errores;
}
