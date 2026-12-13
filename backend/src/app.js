const express = require('express');
const cors = require('cors');
const { getDb, guardar, siguienteId } = require('./store');

const app = express();
app.use(cors());
app.use(express.json());

const TIPOS_EVENTO = ['Conferencia', 'Taller', 'Seminario'];
const TIPOS_PARTICIPANTE = ['Estudiante', 'Docente'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizar = (s) =>
  String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const texto = (v) => typeof v === 'string' && v.trim() !== '';
const idValido = (id) => /^\d+$/.test(String(id));

const conConteo = (e) => ({
  ...e,
  inscritos: getDb().inscripciones.filter((i) => i.eventoId === e.id).length,
});

const validarEvento = (b) => {
  const errores = [];
  if (!texto(b.titulo)) errores.push("El campo 'titulo' es obligatorio");
  if (!TIPOS_EVENTO.includes(b.tipo)) errores.push(`El campo 'tipo' debe ser: ${TIPOS_EVENTO.join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.fecha || '') || Number.isNaN(Date.parse(b.fecha))) {
    errores.push("El campo 'fecha' debe tener formato AAAA-MM-DD");
  }
  if (!/^\d{2}:\d{2}$/.test(b.hora || '')) errores.push("El campo 'hora' debe tener formato HH:MM");
  if (!texto(b.lugar)) errores.push("El campo 'lugar' es obligatorio");
  if (!Number.isInteger(b.cupo) || b.cupo <= 0) errores.push("El campo 'cupo' debe ser un entero mayor que 0");
  return errores;
};

const validarParticipante = (b) => {
  const errores = [];
  if (!texto(b.nombres)) errores.push("El campo 'nombres' es obligatorio");
  if (!texto(b.apellidos)) errores.push("El campo 'apellidos' es obligatorio");
  if (!texto(b.correo) || !EMAIL_RE.test(b.correo)) errores.push("El campo 'correo' no tiene un formato válido");
  if (!TIPOS_PARTICIPANTE.includes(b.tipo)) errores.push(`El campo 'tipo' debe ser: ${TIPOS_PARTICIPANTE.join(', ')}`);
  return errores;
};

const datosEvento = (b) => ({
  titulo: b.titulo.trim(),
  tipo: b.tipo,
  fecha: b.fecha,
  hora: b.hora,
  lugar: b.lugar.trim(),
  cupo: b.cupo,
  descripcion: typeof b.descripcion === 'string' ? b.descripcion.trim() : '',
});

app.get('/api/health', (req, res) => res.json({ estado: 'OK' }));

/* ---------------- EVENTOS ---------------- */

// Listar / buscar
app.get('/api/eventos', (req, res) => {
  const q = normalizar(req.query.q).trim();
  let lista = getDb().eventos;
  if (q) {
    lista = lista.filter((e) =>
      [e.titulo, e.tipo, e.lugar, e.descripcion].some((campo) => normalizar(campo).includes(q))
    );
  }
  const ordenados = [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha));
  res.json(ordenados.map(conConteo));
});

// Consultar
app.get('/api/eventos/:id', (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ mensaje: 'ID inválido' });
  const evento = getDb().eventos.find((e) => e.id === Number(req.params.id));
  if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });
  res.json(conConteo(evento));
});

// Registrar
app.post('/api/eventos', (req, res) => {
  const errores = validarEvento(req.body);
  if (errores.length) return res.status(400).json({ mensaje: 'Datos inválidos', errores });
  const evento = { id: siguienteId('evento'), ...datosEvento(req.body) };
  getDb().eventos.push(evento);
  guardar();
  res.status(201).json(conConteo(evento));
});

// Actualizar
app.put('/api/eventos/:id', (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ mensaje: 'ID inválido' });
  const db = getDb();
  const indice = db.eventos.findIndex((e) => e.id === Number(req.params.id));
  if (indice === -1) return res.status(404).json({ mensaje: 'Evento no encontrado' });
  const errores = validarEvento(req.body);
  if (errores.length) return res.status(400).json({ mensaje: 'Datos inválidos', errores });
  const inscritos = db.inscripciones.filter((i) => i.eventoId === db.eventos[indice].id).length;
  if (req.body.cupo < inscritos) {
    return res.status(400).json({ mensaje: `El cupo no puede ser menor que los inscritos actuales (${inscritos})` });
  }
  db.eventos[indice] = { id: db.eventos[indice].id, ...datosEvento(req.body) };
  guardar();
  res.json(conConteo(db.eventos[indice]));
});

// Eliminar
app.delete('/api/eventos/:id', (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ mensaje: 'ID inválido' });
  const db = getDb();
  const id = Number(req.params.id);
  if (!db.eventos.some((e) => e.id === id)) return res.status(404).json({ mensaje: 'Evento no encontrado' });
  db.eventos = db.eventos.filter((e) => e.id !== id);
  db.inscripciones = db.inscripciones.filter((i) => i.eventoId !== id);
  guardar();
  res.json({ mensaje: 'Evento eliminado correctamente' });
});

/* ---------------- INSCRIPCIONES ---------------- */

// Consultar inscritos de un evento
app.get('/api/eventos/:id/inscritos', (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ mensaje: 'ID inválido' });
  const db = getDb();
  const id = Number(req.params.id);
  if (!db.eventos.some((e) => e.id === id)) return res.status(404).json({ mensaje: 'Evento no encontrado' });
  const inscritos = db.inscripciones
    .filter((i) => i.eventoId === id)
    .map((i) => ({ ...db.participantes.find((p) => p.id === i.participanteId), fechaInscripcion: i.fecha }));
  res.json(inscritos);
});

// Inscribir participante en un evento
app.post('/api/eventos/:id/inscritos', (req, res) => {
  if (!idValido(req.params.id)) return res.status(400).json({ mensaje: 'ID inválido' });
  const db = getDb();
  const evento = db.eventos.find((e) => e.id === Number(req.params.id));
  if (!evento) return res.status(404).json({ mensaje: 'Evento no encontrado' });
  const participanteId = Number(req.body.participanteId);
  if (!Number.isInteger(participanteId)) return res.status(400).json({ mensaje: "El campo 'participanteId' es obligatorio" });
  if (!db.participantes.some((p) => p.id === participanteId)) {
    return res.status(404).json({ mensaje: 'Participante no encontrado' });
  }
  if (db.inscripciones.some((i) => i.eventoId === evento.id && i.participanteId === participanteId)) {
    return res.status(409).json({ mensaje: 'El participante ya está inscrito en este evento' });
  }
  const inscritos = db.inscripciones.filter((i) => i.eventoId === evento.id).length;
  if (inscritos >= evento.cupo) return res.status(409).json({ mensaje: 'El evento no tiene cupos disponibles' });
  const inscripcion = { eventoId: evento.id, participanteId, fecha: new Date().toISOString().slice(0, 10) };
  db.inscripciones.push(inscripcion);
  guardar();
  res.status(201).json(inscripcion);
});

/* ---------------- PARTICIPANTES ---------------- */

app.get('/api/participantes', (req, res) => res.json(getDb().participantes));

app.post('/api/participantes', (req, res) => {
  const errores = validarParticipante(req.body);
  if (errores.length) return res.status(400).json({ mensaje: 'Datos inválidos', errores });
  const db = getDb();
  if (db.participantes.some((p) => normalizar(p.correo) === normalizar(req.body.correo))) {
    return res.status(409).json({ mensaje: 'Ya existe un participante con ese correo' });
  }
  const participante = {
    id: siguienteId('participante'),
    nombres: req.body.nombres.trim(),
    apellidos: req.body.apellidos.trim(),
    correo: req.body.correo.trim(),
    tipo: req.body.tipo,
  };
  db.participantes.push(participante);
  guardar();
  res.status(201).json(participante);
});

module.exports = app;
