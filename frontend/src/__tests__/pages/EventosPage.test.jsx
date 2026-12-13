import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventosPage from '../../pages/EventosPage';
import * as eventosApi from '../../api/eventosApi';
import { eventoA, eventoB } from '../../testUtils/fixtures';

jest.mock('../../api/eventosApi', () => ({
  listarEventos: jest.fn(),
  eliminarEvento: jest.fn(),
}));

const renderPagina = () =>
  render(
    <MemoryRouter>
      <EventosPage />
    </MemoryRouter>
  );

beforeEach(() => jest.resetAllMocks());

describe('EventosPage (integración con la API simulada)', () => {
  test('muestra el indicador de carga y luego los eventos', async () => {
    eventosApi.listarEventos.mockResolvedValue([eventoA, eventoB]);
    renderPagina();
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(await screen.findByText(eventoA.titulo)).toBeInTheDocument();
    expect(screen.getByText(eventoB.titulo)).toBeInTheDocument();
    expect(eventosApi.listarEventos).toHaveBeenCalledWith('');
  });

  test('muestra un mensaje cuando no hay eventos', async () => {
    eventosApi.listarEventos.mockResolvedValue([]);
    renderPagina();
    expect(await screen.findByText(/no se encontraron eventos/i)).toBeInTheDocument();
  });

  test('muestra el error si falla la API', async () => {
    eventosApi.listarEventos.mockRejectedValue({ response: { data: { mensaje: 'Fallo del servidor' } } });
    renderPagina();
    expect(await screen.findByRole('alert')).toHaveTextContent('Fallo del servidor');
  });

  test('busca eventos con el texto ingresado', async () => {
    eventosApi.listarEventos.mockResolvedValue([eventoA, eventoB]);
    renderPagina();
    await screen.findByText(eventoA.titulo);
    eventosApi.listarEventos.mockResolvedValue([eventoB]);
    fireEvent.change(screen.getByRole('searchbox', { name: /buscar eventos/i }), { target: { value: 'react' } });
    fireEvent.click(screen.getByRole('button', { name: 'Buscar' }));
    await waitFor(() => expect(eventosApi.listarEventos).toHaveBeenLastCalledWith('react'));
    await waitFor(() => expect(screen.queryByText(eventoA.titulo)).not.toBeInTheDocument());
    expect(screen.getByText(eventoB.titulo)).toBeInTheDocument();
  });

  test('elimina un evento tras confirmar', async () => {
    eventosApi.listarEventos.mockResolvedValue([eventoA, eventoB]);
    eventosApi.eliminarEvento.mockResolvedValue({ mensaje: 'ok' });
    renderPagina();
    await screen.findByText(eventoA.titulo);

    fireEvent.click(screen.getByRole('button', { name: `Eliminar evento ${eventoA.titulo}` }));
    const dialogo = await screen.findByRole('dialog');
    expect(dialogo).toHaveTextContent(eventoA.titulo);

    eventosApi.listarEventos.mockResolvedValue([eventoB]);
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Eliminar' }));

    await waitFor(() => expect(eventosApi.eliminarEvento).toHaveBeenCalledWith(eventoA.id));
    expect(await screen.findByText('Evento eliminado correctamente')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText(eventoA.titulo)).not.toBeInTheDocument());
  });

  test('no elimina si se cancela la confirmación', async () => {
    eventosApi.listarEventos.mockResolvedValue([eventoA]);
    renderPagina();
    await screen.findByText(eventoA.titulo);
    fireEvent.click(screen.getByRole('button', { name: `Eliminar evento ${eventoA.titulo}` }));
    const dialogo = await screen.findByRole('dialog');
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(eventosApi.eliminarEvento).not.toHaveBeenCalled();
  });
});
