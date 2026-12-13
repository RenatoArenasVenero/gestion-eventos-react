import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ParticipantesPage from '../../pages/ParticipantesPage';
import * as participantesApi from '../../api/participantesApi';
import { ana } from '../../testUtils/fixtures';

jest.mock('../../api/participantesApi', () => ({
  listarParticipantes: jest.fn(),
  crearParticipante: jest.fn(),
}));

beforeEach(() => jest.resetAllMocks());

describe('ParticipantesPage', () => {
  test('lista los participantes registrados', async () => {
    participantesApi.listarParticipantes.mockResolvedValue([ana]);
    render(<ParticipantesPage />);
    expect(await screen.findByRole('cell', { name: 'Ana Pérez' })).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'ana@xyz.edu' })).toBeInTheDocument();
  });

  test('registra un participante y actualiza la lista', async () => {
    participantesApi.listarParticipantes.mockResolvedValue([]);
    participantesApi.crearParticipante.mockResolvedValue(ana);
    render(<ParticipantesPage />);
    await screen.findByText(/aún no hay participantes/i);

    participantesApi.listarParticipantes.mockResolvedValue([ana]);
    fireEvent.change(screen.getByLabelText('Nombres'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Apellidos'), { target: { value: 'Pérez' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@xyz.edu' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));

    await waitFor(() =>
      expect(participantesApi.crearParticipante).toHaveBeenCalledWith({
        nombres: 'Ana',
        apellidos: 'Pérez',
        correo: 'ana@xyz.edu',
        tipo: 'Estudiante',
      })
    );
    expect(await screen.findByText('Participante registrado correctamente')).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Ana Pérez' })).toBeInTheDocument();
  });

  test('muestra el error de correo duplicado', async () => {
    participantesApi.listarParticipantes.mockResolvedValue([]);
    participantesApi.crearParticipante.mockRejectedValue({
      response: { data: { mensaje: 'Ya existe un participante con ese correo' } },
    });
    render(<ParticipantesPage />);
    await screen.findByText(/aún no hay participantes/i);
    fireEvent.change(screen.getByLabelText('Nombres'), { target: { value: 'Ana' } });
    fireEvent.change(screen.getByLabelText('Apellidos'), { target: { value: 'Pérez' } });
    fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'ana@xyz.edu' } });
    fireEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ya existe un participante con ese correo');
  });
});
