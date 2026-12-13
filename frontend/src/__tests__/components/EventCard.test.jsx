import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventCard from '../../components/EventCard';
import { eventoA } from '../../testUtils/fixtures';

const renderCard = (props = {}) =>
  render(
    <MemoryRouter>
      <EventCard evento={eventoA} onDelete={() => {}} {...props} />
    </MemoryRouter>
  );

describe('EventCard', () => {
  test('muestra los datos del evento', () => {
    renderCard();
    expect(screen.getByRole('heading', { name: eventoA.titulo })).toBeInTheDocument();
    expect(screen.getByText(eventoA.tipo)).toBeInTheDocument();
    expect(screen.getByText(eventoA.lugar)).toBeInTheDocument();
    expect(screen.getByText('Inscritos: 3 / 50')).toBeInTheDocument();
  });

  test('enlaza al detalle y a la edición', () => {
    renderCard();
    expect(screen.getByRole('link', { name: 'Ver detalle' })).toHaveAttribute('href', '/eventos/1');
    expect(screen.getByRole('link', { name: 'Editar' })).toHaveAttribute('href', '/eventos/1/editar');
  });

  test('avisa al padre cuando se pulsa eliminar', () => {
    const onDelete = jest.fn();
    renderCard({ onDelete });
    fireEvent.click(screen.getByRole('button', { name: `Eliminar evento ${eventoA.titulo}` }));
    expect(onDelete).toHaveBeenCalledWith(eventoA);
  });
});
