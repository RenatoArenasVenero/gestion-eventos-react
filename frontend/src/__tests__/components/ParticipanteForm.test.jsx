import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ParticipanteForm from '../../components/ParticipanteForm';

const llenar = () => {
  fireEvent.change(screen.getByLabelText('Nombres'), { target: { value: 'Ana' } });
  fireEvent.change(screen.getByLabelText('Apellidos'), { target: { value: 'Pérez' } });
  fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@xyz.edu' } });
};

describe('ParticipanteForm', () => {
  test('valida los campos antes de enviar', () => {
    const onSubmit = jest.fn();
    render(<ParticipanteForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(screen.getByText('Los nombres son obligatorios')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un correo válido')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('envía los datos y limpia el formulario si el registro es exitoso', async () => {
    const onSubmit = jest.fn().mockResolvedValue(true);
    render(<ParticipanteForm onSubmit={onSubmit} />);
    llenar();
    fireEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({
        nombres: 'Ana',
        apellidos: 'Pérez',
        correo: 'ana@xyz.edu',
        tipo: 'Estudiante',
      })
    );
    await waitFor(() => expect(screen.getByLabelText('Nombres')).toHaveValue(''));
  });

  test('conserva los datos si el registro falla', async () => {
    const onSubmit = jest.fn().mockResolvedValue(false);
    render(<ParticipanteForm onSubmit={onSubmit} />);
    llenar();
    fireEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(screen.getByLabelText('Nombres')).toHaveValue('Ana');
  });
});
