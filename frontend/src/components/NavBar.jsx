import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

export default function NavBar() {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => setAbierto(false);
  const clase = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand" to="/" onClick={cerrar}>
          UTXYZ Eventos
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-label="Mostrar u ocultar el menú"
          aria-expanded={abierto}
          onClick={() => setAbierto((a) => !a)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${abierto ? ' show' : ''}`}>
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <NavLink className={clase} to="/" end onClick={cerrar}>
                Eventos
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={clase} to="/participantes" onClick={cerrar}>
                Participantes
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
