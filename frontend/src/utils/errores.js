// Obtiene un mensaje legible a partir de un error de Axios
export function getErrorMessage(error) {
  const data = error && error.response && error.response.data;
  if (data) {
    if (Array.isArray(data.errores) && data.errores.length) return data.errores.join('. ');
    if (data.mensaje) return data.mensaje;
  }
  if (error && error.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder';
  if (error && error.message === 'Network Error') return 'No se pudo conectar con el servidor';
  return (error && error.message) || 'Ocurrió un error inesperado';
}
