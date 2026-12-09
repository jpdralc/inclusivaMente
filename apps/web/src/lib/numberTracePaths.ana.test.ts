import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildNumberTraceExercise,
  buildPartialSvgPath,
  getNumberTracingTarget,
  getNumberTracingTotalRounds,
  isNumberTracingPhase
} from './numberTracePaths.ts';

describe('numberTracePaths - Ana Vitória (571392)', () => {
  it('1. reconhece apenas numeros-tracar-1 e numeros-tracar-2 como fases de traçado', () => {
    assert.equal(isNumberTracingPhase('numeros-tracar-1'), true);
    assert.equal(isNumberTracingPhase('numeros-tracar-2'), true);
    assert.equal(isNumberTracingPhase('numeros-nivel-1'), false);
    assert.equal(isNumberTracingPhase('minhoca-crescente'), false);
  });

  it('2. retorna exatamente 4 rodadas para cada fase de traçado e 0 para outras fases', () => {
    assert.equal(getNumberTracingTotalRounds('numeros-tracar-1'), 4);
    assert.equal(getNumberTracingTotalRounds('numeros-tracar-2'), 4);
    assert.equal(getNumberTracingTotalRounds('numeros-nivel-2'), 0);
  });

  it('3. gera 4 números distintos de 1 algarismo (1 a 9) na mesma sessão do nível 1', () => {
    const targets = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-1', r, 42));
    assert.equal(new Set(targets).size, 4);
    for (const n of targets) {
      assert.ok(n >= 1 && n <= 9);
    }
  });

  it('4. gera 4 números distintos de 2 algarismos (10 a 99) na mesma sessão do nível 2', () => {
    const targets = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-2', r, 42));
    assert.equal(new Set(targets).size, 4);
    for (const n of targets) {
      assert.ok(n >= 10 && n <= 99);
    }
  });

  it('5. varia os números sorteados entre sessões diferentes', () => {
    const sessaoA = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-2', r, 10)).join(',');
    const sessaoB = [0, 1, 2, 3].map((r) => getNumberTracingTarget('numeros-tracar-2', r, 77)).join(',');
    assert.notEqual(sessaoA, sessaoB);
  });

  it('6. constrói layout de 1 dígito com viewBox proporcional e ao menos 1 traço', () => {
    const ex = buildNumberTraceExercise('numeros-tracar-1', 0, 15);
    assert.equal(ex.digits.length, 1);
    assert.equal(ex.viewBoxWidth, 120);
    assert.equal(ex.viewBoxHeight, 160);
    assert.ok(ex.totalStrokes >= 1);
  });

  it('7. constrói layout de 2 dígitos com deslocamento horizontal sem sobreposição', () => {
    const ex = buildNumberTraceExercise('numeros-tracar-2', 0, 15);
    assert.equal(ex.digits.length, 2);
    assert.equal(ex.digits[0].offsetX, 0);
    assert.ok(ex.digits[1].offsetX > 120);
    assert.equal(ex.viewBoxWidth, 254);
  });

  it('8. garante que o dígito 4 começa sempre pelas pontas livres (direita e perna de baixo)', () => {
    let checked = false;
    for (let seed = 1; seed <= 50 && !checked; seed += 1) {
      for (let round = 0; round < 4; round += 1) {
        const ex = buildNumberTraceExercise('numeros-tracar-1', round, seed);
        if (ex.value === 4) {
          const [tracoDireita, tracoPerna] = ex.digits[0].strokes;
          assert.equal(Math.round(tracoDireita.dots[0].x), 94);
          assert.equal(Math.round(tracoDireita.dots[0].y), 98);
          assert.equal(Math.round(tracoPerna.dots[0].x), 76);
          assert.equal(Math.round(tracoPerna.dots[0].y), 136);
          checked = true;
          break;
        }
      }
    }
    assert.equal(checked, true);
  });

  it('9. buildPartialSvgPath retorna vazio para distância <= 0 e caminho completo no final', () => {
    const ex = buildNumberTraceExercise('numeros-tracar-1', 0, 5);
    const stroke = ex.digits[0].strokes[0];
    assert.equal(buildPartialSvgPath(stroke, 0), '');
    assert.equal(buildPartialSvgPath(stroke, -10), '');
    assert.equal(buildPartialSvgPath(stroke, stroke.totalLength), stroke.svgPath);
  });

  it('10. buildPartialSvgPath gera segmento intermediário válido começando com M', () => {
    const ex = buildNumberTraceExercise('numeros-tracar-1', 1, 5);
    const stroke = ex.digits[0].strokes[0];
    const partial = buildPartialSvgPath(stroke, stroke.totalLength * 0.5);
    assert.ok(partial.startsWith('M '));
    assert.ok(partial.length < stroke.svgPath.length);
  });
});
