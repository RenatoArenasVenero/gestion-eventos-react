import { useState } from 'react';

export default function SearchBar({ onSearch, placeholder = 'Buscar por título, tipo o lugar' }) {
  const [valor, setValor] = useState('');

  const enviar = (e) => {
    e.preventDefault();
    onSearch(valor.trim());
  };

  const limpiar = () => {
    setValor('');
    onSearch('');
  };

  return (
    <form className="input-group mb-4" onSubmit={enviar} role="search">
      <input
        type="search"
        className="form-control"
        aria-label="Buscar eventos"
        placeholder={placeholder}
        value={valor}
        onChange={(e) => setValor(e.target.value)}
      />
      <button type="submit" className="btn btn-primary">
        Buscar
      </button>
      <button type="button" className="btn btn-outline-secondary" onClick={limpiar}>
        Limpiar
      </button>
    </form>
  );
}
