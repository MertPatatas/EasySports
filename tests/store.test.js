const test = require('node:test');
const assert = require('node:assert/strict');
const { seed, day } = require('../js/data.js');
const { createStore } = require('../js/store.js');

const fresh = () => createStore(seed());

test('pedir plaza queda pendiente hasta que el organizador acepta', () => {
  const s = fresh();
  s.setUser('u3');
  s.requestJoin('e3');
  assert.equal(s.entry(s.event('e3'), 'u3').status, 'pendiente');
  assert.throws(() => s.decide('e3', 'u3', true), /organizador/);
  s.setUser('u4');
  s.decide('e3', 'u3', true);
  assert.ok(s.members(s.event('e3')).includes('u3'));
});

test('no se aceptan más personas que plazas', () => {
  const s = fresh(); // e1: 4 plazas, organiza u1, u2 aceptada
  s.decide('e1', 'u3', true);
  s.decide('e1', 'u6', true);
  s.setUser('u5');
  assert.throws(() => s.requestJoin('e1'), /plazas/);
});

test('cerrar exige pasar lista a todos y afecta a la fiabilidad', () => {
  const s = fresh();
  const before = s.reliability('u5');
  assert.throws(() => s.finish('e7', { u4: true }), /todos/);
  s.finish('e7', { u4: true, u5: false, u6: true });
  const after = s.reliability('u5');
  assert.equal(after.records, before.records + 1);
  assert.ok(after.score < before.score);
});

test('solo se valora una vez y solo entre asistentes', () => {
  const s = fresh();
  s.finish('e7', { u4: true, u5: false, u6: true });
  assert.throws(() => s.rate('e7', 'u5', 1), /valorar/);
  s.rate('e7', 'u4', 5);
  assert.throws(() => s.rate('e7', 'u4', 1), /valorar/);
  s.setUser('u5');
  assert.throws(() => s.rate('e7', 'u1', 1), /valorar/);
});

test('cancelar cuenta como falta del organizador', () => {
  const s = fresh();
  const before = s.reliability('u1');
  s.cancel('e1');
  assert.equal(s.reliability('u1').records, before.records + 1);
  assert.ok(s.reliability('u1').score < before.score);
});

test('crear valida fecha y plazas', () => {
  const s = fresh();
  const base = { sport: 'padel', title: 'Prueba', place: 'Pista', date: day(2, '12:00'), slots: 4 };
  assert.throws(() => s.createEvent({ ...base, date: day(-2, '12:00') }), /futura/);
  assert.throws(() => s.createEvent({ ...base, slots: 1 }), /plazas/);
  assert.equal(s.createEvent(base).organizerId, 'u1');
});

test('el chat es solo para apuntados', () => {
  const s = fresh();
  s.setUser('u3');
  assert.throws(() => s.sendMessage('e3', 'hola'), /apuntados/);
});
