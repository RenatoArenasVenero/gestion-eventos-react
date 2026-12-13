import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar';
import EventosPage from './pages/EventosPage';
import EventoFormPage from './pages/EventoFormPage';
import EventoDetallePage from './pages/EventoDetallePage';
import ParticipantesPage from './pages/ParticipantesPage';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <>
      <NavBar />
      <main className="container py-4">
        <Routes>
          <Route path="/" element={<EventosPage />} />
          <Route path="/eventos/nuevo" element={<EventoFormPage />} />
          <Route path="/eventos/:id" element={<EventoDetallePage />} />
          <Route path="/eventos/:id/editar" element={<EventoFormPage />} />
          <Route path="/participantes" element={<ParticipantesPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
