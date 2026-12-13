import http from './http';

export const listarEventos = (q) =>
  http.get('/eventos', { params: q ? { q } : {} }).then((r) => r.data);

export const obtenerEvento = (id) => http.get(`/eventos/${id}`).then((r) => r.data);

export const crearEvento = (datos) => http.post('/eventos', datos).then((r) => r.data);

export const actualizarEvento = (id, datos) => http.put(`/eventos/${id}`, datos).then((r) => r.data);

export const eliminarEvento = (id) => http.delete(`/eventos/${id}`).then((r) => r.data);

export const listarInscritos = (eventoId) =>
  http.get(`/eventos/${eventoId}/inscritos`).then((r) => r.data);

export const inscribirParticipante = (eventoId, participanteId) =>
  http.post(`/eventos/${eventoId}/inscritos`, { participanteId: Number(participanteId) }).then((r) => r.data);
