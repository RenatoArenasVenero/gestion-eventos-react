// Almacén de datos simple: memoria + archivo data.json (persistencia básica).
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '..', 'data.json');

const semilla = () => ({
  seq: { evento: 5, participante: 4 },
  eventos: [
    { id: 1, titulo: 'Conferencia de Inteligencia Artificial', tipo: 'Conferencia', fecha: '2027-03-15', hora: '10:00', lugar: 'Auditorio Principal', cupo: 150, descripcion: 'Tendencias actuales de la IA y su impacto en la educación superior.' },
    { id: 2, titulo: 'Taller de React desde cero', tipo: 'Taller', fecha: '2027-03-22', hora: '15:00', lugar: 'Laboratorio 3', cupo: 30, descripcion: 'Construcción de una aplicación con componentes, hooks y consumo de APIs.' },
    { id: 3, titulo: 'Seminario de Ciberseguridad', tipo: 'Seminario', fecha: '2027-04-05', hora: '09:00', lugar: 'Sala de Conferencias B', cupo: 60, descripcion: 'Buenas prácticas de seguridad en aplicaciones web.' },
    { id: 4, titulo: 'Taller de Git y GitHub', tipo: 'Taller', fecha: '2027-04-12', hora: '16:00', lugar: 'Laboratorio 1', cupo: 25, descripcion: 'Control de versiones, ramas y pull requests.' },
  ],
  participantes: [
    { id: 1, nombres: 'Ana', apellidos: 'Pérez', correo: 'ana.perez@xyz.edu', tipo: 'Estudiante' },
    { id: 2, nombres: 'Luis', apellidos: 'Gómez', correo: 'luis.gomez@xyz.edu', tipo: 'Estudiante' },
    { id: 3, nombres: 'María', apellidos: 'Ramírez', correo: 'maria.ramirez@xyz.edu', tipo: 'Docente' },
  ],
  inscripciones: [
    { eventoId: 2, participanteId: 1, fecha: '2026-12-01' },
    { eventoId: 2, participanteId: 3, fecha: '2026-12-02' },
  ],
});

let db;
try {
  db = JSON.parse(fs.readFileSync(FILE, 'utf8'));
} catch (e) {
  db = semilla();
}

const guardar = () => {
  try {
    fs.writeFileSync(FILE, JSON.stringify(db, null, 2));
  } catch (e) {
    console.error('No se pudo guardar data.json:', e.message);
  }
};

const siguienteId = (tipo) => {
  db.seq[tipo] += 1;
  return db.seq[tipo] - 1;
};

const getDb = () => db;

module.exports = { getDb, guardar, siguienteId };
