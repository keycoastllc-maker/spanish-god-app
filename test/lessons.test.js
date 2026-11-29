const test = require('node:test');
const assert = require('node:assert/strict');
const { LESSONS, byId, lessonScene } = require('../lib/lessons.js');

// Words that are ALWAYS written with an accent (no unaccented twin with another meaning),
// so seeing them bare in a lesson is a typo. "esta/está", "tu/tú", "si/sí", "el/él", "mi/mí", "papa/papá" (papa = potato), and verb forms whose
// unaccented spelling is another tense (llegue, equivoque) or a noun (trago, poncho) are left out on purpose.
const ALWAYS_ACCENTED = {
  tambien: 'también', adios: 'adiós', aqui: 'aquí', alli: 'allí', despues: 'después', cafe: 'café', telefono: 'teléfono', rapido: 'rápido',
  numero: 'número', musica: 'música', medico: 'médico', dia: 'día', dias: 'días', ingles: 'inglés',
  sabado: 'sábado', miercoles: 'miércoles', facil: 'fácil', dificil: 'difícil', estomago: 'estómago', alergico: 'alérgico', alergica: 'alérgica',
  automatico: 'automático', deposito: 'depósito', camion: 'camión', modem: 'módem', semaforo: 'semáforo', trafico: 'tráfico', arbitro: 'árbitro',
  futbol: 'fútbol', quinceanera: 'quinceañera', sueter: 'suéter', maquina: 'máquina', cantaros: 'cántaros', dolares: 'dólares', generico: 'genérico',
  perdon: 'perdón', perdi: 'perdí', pasenle: 'pásenle', tomese: 'tómese',
  llevate: 'llévate', prendio: 'prendió', alla: 'allá', mecanico: 'mecánico',
  mas: 'más', manana: 'mañana', senora: 'señora', senor: 'señor', ano: 'año', anos: 'años', espanol: 'español', taqueria: 'taquería', simpatica: 'simpática',
};
const INTERROGATIVES = /¿\s*(?:(?:de|a|en|con|para|por|cada|desde|hasta)\s+)?(que|como|donde|cuando|cuanto|cuanta|cuantos|cuantas|cual|cuales|quien|quienes)\b/i;
const bareWords = (s) => s.toLowerCase().split(/[^a-záéíóúüñ]+/).filter(Boolean);

test('lesson list is well formed', () => {
  const ids = new Set();
  assert.ok(LESSONS.length >= 25);
  const titles = new Set(LESSONS.map((l) => l.es)); assert.equal(titles.size, LESSONS.length, 'Spanish titles are unique');
  for (const l of LESSONS) {
    assert.match(l.id, /^[a-z0-9-]+$/, 'id');
    assert.ok(!ids.has(l.id), `duplicate id ${l.id}`); ids.add(l.id);
    assert.ok(l.title && l.es && l.scene, `${l.id}: title/es/scene`);
    assert.match(l.level, /^(Beginner|Intermediate|Advanced)$/);
    assert.ok(l.items.length >= 6 && l.items.length <= 12, `${l.id}: 6-12 phrases`);
    assert.equal(byId(l.id), l);
    assert.equal(new Set(l.items.map((i) => i.es)).size, l.items.length, `${l.id}: a phrase is repeated`);
    assert.ok(lessonScene(l).includes(l.items[0].es), `${l.id}: practice scene lists the phrases`);
  }
  assert.ok(LESSONS.some((l) => l.free), 'some lessons stay free for the Free plan');
  assert.equal(byId('nope'), null);
});

test('every Spanish line: punctuation, capitals, accents', () => {
  for (const l of LESSONS) for (const it of l.items) {
    const s = it.es, where = `${l.id}: "${s}"`;
    assert.ok(it.en && it.en.trim(), `${where} needs English`);
    assert.equal(s, s.trim(), `${where} has extra spaces`);
    assert.ok(!/\s{2}/.test(s), `${where} has a double space`);
    assert.match(s, /[.?!]$/, `${where} must end with . ? or !`);
    assert.match(s, /^[¿¡]?[A-ZÁÉÍÓÚÑ]/, `${where} must start with a capital`);
    // every ? has its ¿ and every ! has its ¡, in order
    for (const [open, close] of [['¿', '?'], ['¡', '!']]) {
      let depth = 0;
      for (const ch of s) { if (ch === open) depth++; if (ch === close) { depth--; assert.ok(depth >= 0, `${where}: "${close}" without "${open}"`); } }
      assert.equal(depth, 0, `${where}: "${open}" without "${close}"`);
    }
    assert.ok(!INTERROGATIVES.test(s), `${where}: question word needs its accent (qué, cómo, dónde, cuándo, cuánto, cuál, quién)`);
    for (const w of bareWords(s)) assert.ok(!ALWAYS_ACCENTED[w], `${where}: "${w}" should be "${ALWAYS_ACCENTED[w]}"`);
    assert.ok(!/\b\w+cion\b/i.test(s), `${where}: -ción words take an accent`);
    assert.ok(!/["“”]/.test(s), `${where}: no quotes inside a phrase (they change how the voice reads it)`);
  }
});

test('notes quote Spanish with correct accents too', () => {
  for (const l of LESSONS) for (const it of l.items) {
    if (!it.note) continue;
    const quoted = [...it.note.matchAll(/"([^"]+)"/g)].map((m) => m[1]).join(' ');
    for (const w of bareWords(quoted)) assert.ok(!ALWAYS_ACCENTED[w], `${l.id} note: "${w}" should be "${ALWAYS_ACCENTED[w]}"`);
  }
});

test('the checker itself catches common mistakes', () => {
  assert.ok(INTERROGATIVES.test('¿Donde esta el baño?'));
  assert.ok(INTERROGATIVES.test('¿De donde eres?'));
  assert.ok(!INTERROGATIVES.test('¿Cada cuánto tengo que tomar la medicina?'), '"tengo que" is not a question word');
  assert.ok(bareWords('Hasta manana').some((w) => ALWAYS_ACCENTED[w]));
});
