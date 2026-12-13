import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EventoFormPage from '../../pages/EventoFormPage';
import * as eventosApi from '../../api/eventosApi';
import { eventoA } from '../../testUtils/fixtures';

jest.mock('../../api/eventosApi', () => ({
  obtenerEvento: jest.fn(),
  crearEvento: jest.fn(),
  actualizarEvento: jest.fn(),
}));

const renderEn = (ruta) =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/" element={<p>Listado</p>} />
        <Route path="/eventos/nuevo" element={<EventoFormPage />} />
        <Route path="/eventos/:id/editar" element={<EventoFormPage />} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => jest.resetAllMocks());

describe('EventoFormPage', () => {
  test('registra un evento nuevo y vuelve al listado', async () => {
    eventosApi.crearEvento.mockResolvedValue({ id: 9 });
    renderEn('/eventos/nuevo');
    expect(screen.getByRole('heading', { name: 'Registrar evento' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Seminario nuevo' } });
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2027-05-10' } });
    fireEvent.change(screen.getByLabelText('Hora'), { target: { value: '10:30' } });
    fireEvent.change(screen.getByLabelText('Lugar'), { target: { value: 'Aula 101' } });
    fireEvent.change(screen.getByLabelText('Cupo máximo'), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));

    await waitFor(() => expect(eventosApi.crearEvento).toHaveBeenCalledTimes(1));
    expect(eventosApi.crearEvento.mock.calls[0][0]).toMatchObject({ titulo: 'Seminario nuevo', cupo: 40 });
    expect(await screen.findByText('Listado')).toBeInTheDocument();
  });

  test('muestra el error que devuelve la API al guardar', async () => {
    eventosApi.crearEvento.mockRejectedValue({ response: { data: { mensaje: 'Datos inválidos' } } });
    renderEn('/eventos/nuevo');
    fireEvent.change(screen.getByLabelText('Título'), { target: { value: 'Evento' } });
    fireEvent.change(screen.getByLabelText('Fecha'), { target: { value: '2027-05-10' } });
    fireEvent.change(screen.getByLabelText('Hora'), { target: { value: '10:30' } });
    fireEvent.change(screen.getByLabelText('Lugar'), { target: { value: 'Aula' } });
    fireEvent.change(screen.getByLabelText('Cupo máximo'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar evento' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Datos inválidos');
  });

  test('carga el evento y lo actualiza al editar', async () => {
    eventosApi.obtenerEvento.mockResolvedValue(eventoA);
    eventosApi.actualizarEvento.mockResolvedValue({ ...eventoA, lugar: 'Aula Magna' });
    renderEn('/eventos/1/editar');

    expect(await screen.findByDisplayValue(eventoA.titulo)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Editar evento' })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Lugar'), { target: { value: 'Aula Magna' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    await waitFor(() => expect(eventosApi.actualizarEvento).toHaveBeenCalledTimes(1));
    expect(eventosApi.actualizarEvento.mock.calls[0][0]).toBe('1');
    expect(eventosApi.actualizarEvento.mock.calls[0][1]).toMatchObject({ lugar: 'Aula Magna' });
  });
});
