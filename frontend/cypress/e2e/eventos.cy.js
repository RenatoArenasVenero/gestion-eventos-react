// Pruebas funcionales (E2E). Usan cy.intercept, por lo que no requieren el backend.
// Ejecutar: 1) npm run dev   2) npm run cypress:open
describe('Gestión de eventos', () => {
  beforeEach(() => {
    cy.intercept('GET', '/api/eventos', { fixture: 'eventos.json' }).as('listar');
  });

  it('muestra el listado de eventos', () => {
    cy.visit('/');
    cy.wait('@listar');
    cy.contains('Conferencia de Inteligencia Artificial').should('be.visible');
    cy.contains('Taller de React desde cero').should('be.visible');
  });

  it('busca eventos por texto', () => {
    cy.intercept('GET', '/api/eventos?q=react', [
      { id: 2, titulo: 'Taller de React desde cero', tipo: 'Taller', fecha: '2027-03-22', hora: '15:00', lugar: 'Laboratorio 3', cupo: 30, descripcion: '', inscritos: 2 },
    ]).as('buscar');
    cy.visit('/');
    cy.get('input[type="search"]').type('react');
    cy.contains('button', 'Buscar').click();
    cy.wait('@buscar');
    cy.contains('Taller de React desde cero').should('be.visible');
    cy.contains('Conferencia de Inteligencia Artificial').should('not.exist');
  });

  it('registra un evento nuevo', () => {
    cy.intercept('POST', '/api/eventos', { statusCode: 201, body: { id: 9, titulo: 'Seminario nuevo' } }).as('crear');
    cy.visit('/eventos/nuevo');
    cy.get('#titulo').type('Seminario nuevo');
    cy.get('#fecha').type('2027-05-10');
    cy.get('#hora').type('10:30');
    cy.get('#lugar').type('Aula 101');
    cy.get('#cupo').type('40');
    cy.contains('button', 'Guardar evento').click();
    cy.wait('@crear');
    cy.contains('Evento registrado correctamente').should('be.visible');
  });

  it('muestra errores de validación en el formulario', () => {
    cy.visit('/eventos/nuevo');
    cy.contains('button', 'Guardar evento').click();
    cy.contains('El título es obligatorio').should('be.visible');
    cy.contains('La fecha es obligatoria').should('be.visible');
  });
});
