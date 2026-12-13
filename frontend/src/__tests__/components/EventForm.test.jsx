import { render, screen, fireEvent } from '@testing-library/react';
import EventForm from '../../components/EventForm';
import { eventoA } from '../../testUtils/fixtures';

const llenar = (campos) => {
  Object.entries(campos).forEach(([etiqueta, valor]) => {
    fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } });
  });
};

describe('EventForm', () => {
  test('muestra errores y no envía si faltan datos', () => {
    const onSubmit = jest.fn();
    render(<EventForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));
    expect(screen.getByText(/el título es obligatorio/i)).toBeInTheDocument();
    expect(screen.getByText('La fecha es obligatoria')).toBeInTheDocument();
    expect(screen.getByText('La hora es obligatoria')).toBeInTheDocument();
    expect(screen.getByText('El lugar es obligatorio')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('envía los datos con el cupo como número', () => {
    const onSubmit = jest.fn();
    render(<EventForm onSubmit={onSubmit} />);
    llenar({
      Título: 'Seminario de Datos',
      'Tipo de evento': 'Seminario',
      Fecha: '2027-05-10',
      Hora: '10:30',
      Lugar: 'Aula 101',
      'Cupo máximo': '40',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));
    expect(onSubmit).toHaveBeenCalledWith({
      titulo: 'Seminario de Datos',
      tipo: 'Seminario',
      fecha: '2027-05-10',
      hora: '10:30',
      lugar: 'Aula 101',
      cupo: 40,
      descripcion: '',
    });
  });

  test('carga los valores iniciales al editar', () => {
    render(<EventForm inicial={eventoA} onSubmit={() => {}} etiquetaBoton="Guardar cambios" />);
    expect(screen.getByLabelText('Título')).toHaveValue(eventoA.titulo);
    expect(screen.getByLabelText('Cupo máximo')).toHaveValue(50);
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument();
  });

  test('deshabilita el botón mientras guarda', () => {
    render(<EventForm onSubmit={() => {}} guardando />);
    expect(screen.getByRole('button', { name: 'Guardando...' })).toBeDisabled();
  });
});
