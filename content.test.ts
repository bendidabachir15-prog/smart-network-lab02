import test from 'node:test';
import assert from 'node:assert/strict';
import { QUIZ_SETS, maxPoints, pointsFor, type Question } from '../src/data/quiz';
import { GLOSSARY } from '../src/data/glossary';
import { OSI, TCPIP } from '../src/data/osi';
import { PROTOCOLS } from '../src/data/protocols';
import { SCENARIOS } from '../src/data/scenarios';
import { REVISION } from '../src/data/revision';
import { UI } from '../src/data/ui';

const set = (id: string) => QUIZ_SETS.find((s) => s.id === id)!;
// Arabic text must contain Arabic letters, unless it is purely technical (numbers, acronyms, addresses) or identical to the French string.
const arOk = (ar: string) => /[\u0600-\u06FF]/.test(ar) || !/[a-zàâçéèêëîïôûùü]{6,}/.test(ar);
const arrows = (s: string) => s.replace(/[→←]/g, '→');
const bilingual = (x: { fr: string; ar: string }) => x.fr.trim().length > 0 && x.ar.trim().length > 0 && (arOk(x.ar) || arrows(x.ar) === arrows(x.fr));

function perfectAnswer(q: Question): unknown {
  switch (q.kind) {
    case 'mcq': return q.answer;
    case 'tf': return q.answer;
    case 'match': return Object.fromEntries(q.pairs.map((_, i) => [i, i]));
    case 'practical': return q.accepted[0];
  }
}
function wrongAnswer(q: Question): unknown {
  switch (q.kind) {
    case 'mcq': return (q.answer + 1) % q.options.length;
    case 'tf': return !q.answer;
    case 'match': return Object.fromEntries(q.pairs.map((_, i) => [i, (i + 1) % q.pairs.length]));
    case 'practical': return 'zzz-wrong';
  }
}

test('assessment quotas required by the brief', () => {
  assert.equal(set('m83-mcq').questions.length, 12);
  assert.ok(set('m83-mcq').questions.every((q) => q.kind === 'mcq'));
  assert.equal(set('m83-tf').questions.length, 10);
  assert.ok(set('m83-tf').questions.every((q) => q.kind === 'tf'));
  assert.equal(set('m83-match').questions.length, 2);
  assert.ok(set('m83-match').questions.every((q) => q.kind === 'match'));
  assert.equal(set('final').questions.length, 20);
  assert.equal(maxPoints(set('final')), 20);
  assert.ok(set('m84').questions.length >= 5 && set('m85').questions.length >= 5);
});

test('the quiz includes all four exercise kinds', () => {
  const kinds = new Set(QUIZ_SETS.flatMap((s) => s.questions.map((q) => q.kind)));
  for (const k of ['mcq', 'tf', 'match', 'practical']) assert.ok(kinds.has(k as never), k);
});

test('question ids are unique and every question is bilingual with an explanation', () => {
  const ids = QUIZ_SETS.flatMap((s) => s.questions.map((q) => q.id));
  assert.equal(new Set(ids).size, ids.length, 'duplicate question ids');
  for (const s of QUIZ_SETS) {
    assert.ok(bilingual(s.title) && bilingual(s.desc), s.id);
    for (const q of s.questions) {
      assert.ok(bilingual(q.explain), q.id + ' explain');
      if (q.kind === 'mcq') {
        assert.ok(bilingual(q.q), q.id);
        assert.ok(q.options.length >= 3 && q.answer >= 0 && q.answer < q.options.length, q.id + ' answer index');
        q.options.forEach((o) => assert.ok(bilingual(o), q.id + ' option'));
        assert.equal(new Set(q.options.map((o) => o.fr)).size, q.options.length, q.id + ' duplicate options');
      }
      if (q.kind === 'tf') assert.ok(bilingual(q.q), q.id);
      if (q.kind === 'match') { assert.ok(q.pairs.length >= 3, q.id); q.pairs.forEach((p) => assert.ok(bilingual(p.left) && bilingual(p.right), q.id)); }
      if (q.kind === 'practical') assert.ok(q.accepted.length > 0, q.id);
    }
  }
});

test('scoring: perfect answers give full marks, wrong answers give zero, blanks give zero', () => {
  for (const s of QUIZ_SETS) {
    const perfect = s.questions.reduce((n, q) => n + pointsFor(q, perfectAnswer(q)), 0);
    assert.equal(perfect, maxPoints(s), s.id + ' perfect');
    const wrong = s.questions.reduce((n, q) => n + pointsFor(q, wrongAnswer(q)), 0);
    assert.equal(wrong, 0, s.id + ' wrong');
    assert.equal(s.questions.reduce((n, q) => n + pointsFor(q, undefined), 0), 0, s.id + ' blank');
  }
});

test('true/false answers are balanced (not all the same)', () => {
  const tf = set('m83-tf').questions.map((q) => (q.kind === 'tf' ? q.answer : null));
  assert.ok(tf.includes(true) && tf.includes(false));
});

test('MCQ correct answers are spread across positions', () => {
  const pos = set('m83-mcq').questions.map((q) => (q.kind === 'mcq' ? q.answer : -1));
  assert.ok(new Set(pos).size >= 3, 'positions: ' + pos.join(','));
});

test('practical answers accept normalisation (spaces/case)', () => {
  const q = QUIZ_SETS.flatMap((s) => s.questions).find((x) => x.kind === 'practical')!;
  if (q.kind === 'practical') {
    assert.equal(pointsFor(q, '  ' + q.accepted[0].toUpperCase() + ' '), 1);
    assert.equal(pointsFor(q, ''), 0);
  }
});

test('glossary: ≥ 50 terms with all required bilingual fields', () => {
  assert.ok(GLOSSARY.length >= 50, String(GLOSSARY.length));
  assert.equal(new Set(GLOSSARY.map((t) => t.id)).size, GLOSSARY.length, 'unique ids');
  for (const t of GLOSSARY) {
    assert.ok(t.fr.length > 1 && t.ar.length > 1 && /[\u0600-\u06FF]/.test(t.ar), t.id + ' names');
    assert.ok(bilingual(t.def) && bilingual(t.simple) && bilingual(t.example), t.id + ' texts');
  }
});

test('OSI: 7 layers in order and 4 TCP/IP layers, bilingual', () => {
  assert.equal(OSI.length, 7);
  assert.deepEqual(OSI.map((l) => l.n).sort(), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(TCPIP.length, 4);
  for (const l of OSI) assert.ok(bilingual(l.name), String(l.n));
});

test('protocol lessons: the ten required protocols', () => {
  const ids = PROTOCOLS.map((p) => p.id).sort();
  assert.deepEqual(ids, ['arp', 'dhcp', 'dns', 'ethernet', 'http', 'https', 'icmp', 'ip', 'tcp', 'udp']);
});

test('troubleshooting: four scenarios whose fault and solution exist among the options', () => {
  assert.equal(SCENARIOS.length, 4);
  for (const s of SCENARIOS) {
    assert.ok(s.faults.some((f) => f.id === s.fault), s.id + ' fault');
    assert.ok(s.solutions.some((f) => f.id === s.solution), s.id + ' solution');
    assert.ok(s.checks.length >= 3 && bilingual(s.explanation), s.id);
  }
});

test('revision sheets cover the five modules', () => {
  assert.ok(REVISION.length >= 5);
});

test('every UI string is bilingual', () => {
  for (const [k, v] of Object.entries(UI)) {
    assert.ok(v.fr.trim() && v.ar.trim(), k);
    if (!/^(brand)$/.test(k)) assert.ok(/[؀-ۿ]/.test(v.ar) || /^[A-Z0-9 /.\-+()]+$/.test(v.ar) || v.ar === v.fr, k + ' → ' + v.ar);
  }
});
