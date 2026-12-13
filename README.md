# Plataforma de Gestión de Eventos Académicos - Universidad Tecnológica XYZ

Aplicación web en **React** para gestionar eventos universitarios (conferencias, talleres y seminarios)
y sus participantes. Consume una API REST propia (Node.js + Express).

```
gestion-eventos/
├── backend/    API REST (Express) - puerto 4000
└── frontend/   Aplicación React (Vite) - puerto 5173
```

## Funcionalidades
- **Eventos:** registrar, visualizar, buscar, actualizar y eliminar.
- **Participantes:** registrar, inscribir en eventos y consultar inscritos.

## Tecnologías
React 18 · React Router · Axios · Bootstrap 5 · Vite · Jest · React Testing Library · Cypress (opcional) · Git y GitHub

## Pruebas
```
cd frontend
npm test
npm run test:coverage
```
## API REST
| Método | Ruta | Descripción |
|---|---|---|
| GET | /api/eventos?q=texto | Listar / buscar eventos |
| GET | /api/eventos/:id | Consultar un evento |
| POST | /api/eventos | Registrar evento |
| PUT | /api/eventos/:id | Actualizar evento |
| DELETE | /api/eventos/:id | Eliminar evento |
| GET | /api/eventos/:id/inscritos | Consultar inscritos |
| POST | /api/eventos/:id/inscritos | Inscribir participante `{ "participanteId": 1 }` |
| GET | /api/participantes | Listar participantes |
| POST | /api/participantes | Registrar participante |

## Estructura del frontend
```
src/
├── api/          Cliente Axios y funciones por recurso
├── components/   Componentes reutilizables (NavBar, EventCard, EventForm, FormField, ...)
├── hooks/        Hooks personalizados (useEventos)
├── pages/        Pantallas de la aplicación
├── utils/        Validaciones, formato de fechas y manejo de errores
└── __tests__/    Pruebas unitarias, de integración y funcionales
```
