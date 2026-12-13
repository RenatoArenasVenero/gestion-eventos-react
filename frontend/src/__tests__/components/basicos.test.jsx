import { render, screen, fireEvent, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Loader from '../../components/Loader';
import AlertMessage from '../../components/AlertMessage';
import ConfirmModal from '../../components/ConfirmModal';
import SearchBar from '../../components/SearchBar';
import FormField from '../../components/FormField';

describe('Loader', () => {
  test('muestra el texto de carga con rol status', () => {
    render(<Loader texto="Cargando eventos..." />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando eventos...');
  });
});

describe('AlertMessage', () => {
  test('muestra el mensaje con la clase del tipo', () => {
    render(<AlertMessage tipo="success" mensaje="Guardado" />);
    const alerta = screen.getByRole('alert');
    expect(alerta).toHaveTextContent('Guardado');
    expect(alerta).toHaveClass('alert-success');
  });

  test('no renderiza nada sin mensaje', () => {
    const { container } = render(<AlertMessage mensaje="" />);
    expect(container).toBeEmptyDOMElement();
  });

  test('permite cerrarse', () => {
    const onClose = jest.fn();
    render(<AlertMessage mensaje="Aviso" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /cerrar mensaje/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('ConfirmModal', () => {
  test('no se muestra cuando show es false', () => {
    render(<ConfirmModal show={false} titulo="T" mensaje="M" onConfirm={() => {}} onCancel={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('ejecuta confirmar y cancelar', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(<ConfirmModal show titulo="Eliminar evento" mensaje="¿Seguro?" onConfirm={onConfirm} onCancel={onCancel} />);
    const dialogo = screen.getByRole('dialog');
    expect(within(dialogo).getByText('¿Seguro?')).toBeInTheDocument();
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Eliminar' }));
    fireEvent.click(within(dialogo).getByRole('button', { name: 'Cancelar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe('SearchBar', () => {
  test('envía el texto sin espacios sobrantes', async () => {
    const user = userEvent.setup();
    const onSearch = jest.fn();
    render(<SearchBar onSearch={onSearch} />);
    await user.type(screen.getByRole('searchbox', { name: /buscar eventos/i }), '  react  ');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(onSearch).toHaveBeenCalledWith('react');
  });

  test('limpia la búsqueda', async () => {
    const user = userEvent.setup();
    const onSearch = jest.fn();
    render(<SearchBar onSearch={onSearch} />);
    const campo = screen.getByRole('searchbox', { name: /buscar eventos/i });
    await user.type(campo, 'taller');
    await user.click(screen.getByRole('button', { name: 'Limpiar' }));
    expect(campo).toHaveValue('');
    expect(onSearch).toHaveBeenLastCalledWith('');
  });
});

describe('FormField', () => {
  test('asocia la etiqueta con el campo', () => {
    render(<FormField id="lugar" label="Lugar" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Lugar')).toBeInTheDocument();
  });

  test('muestra el error y marca el campo como inválido', () => {
    render(<FormField id="lugar" label="Lugar" error="Campo obligatorio" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Lugar')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Campo obligatorio')).toBeInTheDocument();
  });

  test('renderiza un select con opciones', () => {
    render(<FormField id="tipo" label="Tipo" as="select" options={['A', 'B']} value="A" onChange={() => {}} />);
    expect(screen.getByRole('combobox', { name: 'Tipo' })).toBeInTheDocument();
    expect(screen.getAllByRole('option')).toHaveLength(2);
  });
});
