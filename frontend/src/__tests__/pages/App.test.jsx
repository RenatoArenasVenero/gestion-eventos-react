import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../../App';
import * as eventosApi from '../../api/eventosApi';
import * as participantesApi from '../../api/participantesApi';
import { eventoA, ana } from '../../testUtils/fixtures';

jest.mock('../../api/eventosApi', () => ({
  listarEventos: jest.fn(),
  obtenerEvento: jest.fn(),
  listarInscritos: jest.fn(),
  crearEvento: jest.fn(),
  actualizarEvento: jest.fn(),
  eliminarEvento: jest.fn(),
  inscribirParticipante: jest.fn(),
}));
jest.mock('../../api/participantesApi', () => ({
  listarParticipantes: jest.fn(),
  crearParticipante: jest.fn(),
}));

const renderApp = (ruta = '/') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>
  );

beforeEach(() => {
  jest.resetAllMocks();
  eventosApi.listarEventos.mockResolvedValue([eventoA]);
  participantesApi.listarParticipantes.mockResolvedValue([ana]);
});

describe('Navegación de la aplicación (pruebas funcionales con React Router)', () => {
  test('la ruta inicial muestra el listado de eventos', async () => {
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Eventos académicos' })).toBeInTheDocument();
    expect(await screen.findByText(eventoA.titulo)).toBeInTheDocument();
  });

  test('navega a participantes desde el menú', async () => {
    renderApp('/');
    await screen.findByText(eventoA.titulo);
    fireEvent.click(screen.getByRole('link', { name: 'Participantes' }));
    expect(await screen.findByRole('heading', { name: 'Participantes' })).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Ana Pérez' })).toBeInTheDocument();
  });

  test('navega al formulario de nuevo evento', async () => {
    renderApp('/');
    await screen.findByText(eventoA.titulo);
    fireEvent.click(screen.getByRole('link', { name: /registrar evento/i }));
    expect(await screen.findByRole('heading', { name: 'Registrar evento' })).toBeInTheDocument();
  });

  test('una ruta inexistente muestra la página 404', () => {
    renderApp('/ruta-que-no-existe');
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
  });
});
