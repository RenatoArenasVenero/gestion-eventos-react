import http from './http';

export const listarParticipantes = () => http.get('/participantes').then((r) => r.data);

export const crearParticipante = (datos) => http.post('/participantes', datos).then((r) => r.data);
