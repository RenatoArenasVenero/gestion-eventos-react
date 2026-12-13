import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EventoDetallePage from '../../pages/EventoDetallePage';
import * as eventosApi from '../../api/eventosApi';
import * as participantesApi from '../../api/participantesApi';
import { eventoA, ana, luis } from '../../testUtils/fixtures';

jest.mock('../../api/eventosApi', () => ({
  obtenerEvento: jest.fn(),
  listarInscritos: jest.fn(),
  inscribirParticipante: jest.fn(),
}));
jest.mock('../../api/participantesApi', () => ({
  listarParticipantes: jest.fn(),
}));

const renderPagina = () =>
  render(
    <MemoryRouter initialEntries={['/eventos/1']}>
      <Routes>
        <Route path="/eventos/:id" element={<EventoDetallePage />} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  jest.resetAllMocks();
  eventosApi.obtenerEvento.mockResolvedValue({ ...eventoA, inscritos: 1 });
  eventosApi.listarInscritos.mockResolvedValue([ana]);
  participantesApi.listarParticipantes.mockResolvedValue([ana, luis]);
});

describe('EventoDetallePage', () => {
  test('muestra el detalle del evento y sus inscritos', async () => {
    renderPagina();
    expect(await screen.findByRole('heading', { name: eventoA.titulo })).toBeInTheDocument();
    expect(screen.getByText('Cupo: 1 / 50')).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'Ana Pérez' })).toBeInTheDocument();
  });

  test('solo ofrece participantes que aún no están inscritos', async () => {
    renderPagina();
    await screen.findByRole('heading', { name: eventoA.titulo });
    const opciones = screen.getAllByRole('option').map((o) => o.textContent);
    expect(opciones).toContain('Luis Gómez');
    expect(opciones).not.toContain('Ana Pérez');
  });

  test('inscribe a un participante y recarga la información', async () => {
    eventosApi.inscribirParticipante.mockResolvedValue({});
    renderPagina();
    await screen.findByRole('heading', { name: eventoA.titulo });

    eventosApi.obtenerEvento.mockResolvedValue({ ...eventoA, inscritos: 2 });
    eventosApi.listarInscritos.mockResolvedValue([ana, luis]);

    fireEvent.change(screen.getByLabelText('Participante'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribir' }));

    await waitFor(() => expect(eventosApi.inscribirParticipante).toHaveBeenCalledWith('1', '2'));
    expect(await screen.findByText('Participante inscrito correctamente')).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Luis Gómez' })).toBeInTheDocument();
    expect(screen.getByText('Cupo: 2 / 50')).toBeInTheDocument();
  });

  test('pide seleccionar un participante antes de inscribir', async () => {
    renderPagina();
    await screen.findByRole('heading', { name: eventoA.titulo });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Selecciona un participante');
    expect(eventosApi.inscribirParticipante).not.toHaveBeenCalled();
  });

  test('muestra el error de la API (por ejemplo, cupo agotado)', async () => {
    eventosApi.inscribirParticipante.mockRejectedValue({
      response: { data: { mensaje: 'El evento no tiene cupos disponibles' } },
    });
    renderPagina();
    await screen.findByRole('heading', { name: eventoA.titulo });
    fireEvent.change(screen.getByLabelText('Participante'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El evento no tiene cupos disponibles');
  });

  test('bloquea la inscripción cuando el cupo está completo', async () => {
    eventosApi.obtenerEvento.mockResolvedValue({ ...eventoA, cupo: 1, inscritos: 1 });
    renderPagina();
    expect(await screen.findByText(/cupo completo/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Inscribir' })).not.toBeInTheDocument();
  });

  test('muestra un error si el evento no existe', async () => {
    eventosApi.obtenerEvento.mockRejectedValue({ response: { data: { mensaje: 'Evento no encontrado' } } });
    renderPagina();
    expect(await screen.findByRole('alert')).toHaveTextContent('Evento no encontrado');
  });
});
