import { getErrorMessage } from '../../utils/errores';
import { formatearFecha } from '../../utils/formato';
import { validarEvento, validarParticipante } from '../../utils/validaciones';

describe('getErrorMessage', () => {
  test('usa el mensaje que envía el backend', () => {
    expect(getErrorMessage({ response: { data: { mensaje: 'Evento no encontrado' } } })).toBe('Evento no encontrado');
  });

  test('une la lista de errores de validación', () => {
    const error = { response: { data: { mensaje: 'Datos inválidos', errores: ['Falta título', 'Falta fecha'] } } };
    expect(getErrorMessage(error)).toBe('Falta título. Falta fecha');
  });

  test('detecta error de red', () => {
    expect(getErrorMessage({ message: 'Network Error' })).toBe('No se pudo conectar con el servidor');
  });

  test('devuelve un mensaje por defecto', () => {
    expect(getErrorMessage(undefined)).toBe('Ocurrió un error inesperado');
  });
});

describe('formatearFecha', () => {
  test('formatea una fecha ISO en español', () => {
    const texto = formatearFecha('2027-03-15');
    expect(texto).toMatch(/2027/);
    expect(texto).toMatch(/marzo/i);
  });

  test('devuelve cadena vacía si no hay fecha', () => {
    expect(formatearFecha('')).toBe('');
  });
});

describe('validarEvento', () => {
  const valido = { titulo: 'Taller', fecha: '2027-01-01', hora: '10:00', lugar: 'Aula 1', cupo: '20' };

  test('no devuelve errores con datos válidos', () => {
    expect(validarEvento(valido)).toEqual({});
  });

  test('exige los campos obligatorios', () => {
    const errores = validarEvento({ titulo: '', fecha: '', hora: '', lugar: '', cupo: '' });
    expect(Object.keys(errores).sort()).toEqual(['cupo', 'fecha', 'hora', 'lugar', 'titulo']);
  });

  test('rechaza cupos no válidos', () => {
    expect(validarEvento({ ...valido, cupo: '0' }).cupo).toBeDefined();
    expect(validarEvento({ ...valido, cupo: '-5' }).cupo).toBeDefined();
    expect(validarEvento({ ...valido, cupo: '2.5' }).cupo).toBeDefined();
  });
});

describe('validarParticipante', () => {
  test('acepta datos correctos', () => {
    expect(validarParticipante({ nombres: 'Ana', apellidos: 'Pérez', correo: 'ana@xyz.edu' })).toEqual({});
  });

  test('rechaza un correo con formato inválido', () => {
    expect(validarParticipante({ nombres: 'Ana', apellidos: 'Pérez', correo: 'ana@' }).correo).toBeDefined();
  });

  test('exige nombres y apellidos', () => {
    const errores = validarParticipante({ nombres: '', apellidos: '', correo: 'ana@xyz.edu' });
    expect(errores.nombres).toBeDefined();
    expect(errores.apellidos).toBeDefined();
  });
});
