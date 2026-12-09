import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ANIMAL_META,
  buildSaposExercise,
  getSaposTotalRounds,
  isSaposPhase
} from './saposLevels.ts';

describe('saposLevels - Diana Maria Melo Matos (569948)', () => {
  it('1. identifica corretamente todas as fases de contagem de sapos', () => {
    assert.equal(isSaposPhase('sapos-contagem'), true);
    assert.equal(isSaposPhase('sapos-nivel-1'), true);
    assert.equal(isSaposPhase('sapos-nivel-4'), true);
    assert.equal(isSaposPhase('estrelas-nivel-1'), false);
  });

  it('2. retorna 2 rodadas por fase de sapos', () => {
    assert.equal(getSaposTotalRounds('sapos-nivel-1'), 2);
    assert.equal(getSaposTotalRounds('sapos-nivel-2'), 2);
    assert.equal(getSaposTotalRounds('sapos-nivel-3'), 2);
    assert.equal(getSaposTotalRounds('sapos-nivel-4'), 2);
  });

  it('3. nível 1 contém apenas sapos e 1 espaço de resposta', () => {
    const ex = buildSaposExercise('sapos-nivel-1', 0, 1);
    assert.equal(ex.level, 1);
    assert.equal(ex.slots.length, 1);
    assert.equal(ex.slots[0].animal, 'frog');
    assert.ok(ex.animalRows.flat().every((a) => a === 'frog'));
  });

  it('4. nível 2 contém sapos e 1 gato com rótulo no singular', () => {
    const ex = buildSaposExercise('sapos-nivel-2', 0, 1);
    assert.equal(ex.slots.length, 2);
    const catSlot = ex.slots.find((s) => s.animal === 'cat');
    assert.ok(catSlot);
    assert.equal(catSlot.expectedCount, 1);
    assert.equal(catSlot.label, 'gato');
  });

  it('5. nível 3 contém 3 espécies distintas (sapos, gatos e cachorros)', () => {
    const ex = buildSaposExercise('sapos-nivel-3', 0, 1);
    assert.equal(ex.slots.length, 3);
    assert.deepEqual(
      ex.slots.map((s) => s.animal),
      ['frog', 'cat', 'dog']
    );
  });

  it('6. nível 4 inclui o dinossauro com 4 espaços de resposta', () => {
    const ex = buildSaposExercise('sapos-nivel-4', 0, 1);
    assert.equal(ex.slots.length, 4);
    assert.deepEqual(
      ex.slots.map((s) => s.animal),
      ['frog', 'cat', 'dog', 'dino']
    );
  });

  it('7. a quantidade de animais renderizados nas linhas corresponde exatamente aos slots', () => {
    for (let lvl = 1; lvl <= 4; lvl += 1) {
      const ex = buildSaposExercise(`sapos-nivel-${lvl}`, 1, 2);
      const flat = ex.animalRows.flat();
      for (const slot of ex.slots) {
        const count = flat.filter((a) => a === slot.animal).length;
        assert.equal(count, slot.expectedCount);
      }
    }
  });

  it('8. inclui todas as cartas corretas exigidas e ao menos 2 cartas distratoras', () => {
    const ex = buildSaposExercise('sapos-nivel-3', 0, 1);
    const required = ex.cards.filter((c) => !c.isDistractor);
    const distractors = ex.cards.filter((c) => c.isDistractor);
    assert.equal(required.length, ex.slots.length);
    assert.ok(distractors.length >= 2);
  });

  it('9. posiciona a carta correta de sapos entre as 3 primeiras cartas do deck', () => {
    for (let seed = 1; seed <= 5; seed += 1) {
      const ex = buildSaposExercise('sapos-nivel-1', 0, seed);
      const frogCardIdx = ex.cards.findIndex((c) => !c.isDistractor);
      assert.ok(frogCardIdx >= 0 && frogCardIdx <= 2);
    }
  });

  it('10. ANIMAL_META possui metadados completos (imagem, singular e plural) para todas as espécies', () => {
    for (const kind of ['frog', 'cat', 'dog', 'dino'] as const) {
      assert.ok(ANIMAL_META[kind].image.startsWith('/images/animals/'));
      assert.ok(ANIMAL_META[kind].singular.length > 0);
      assert.ok(ANIMAL_META[kind].plural.length > 0);
    }
  });
});
