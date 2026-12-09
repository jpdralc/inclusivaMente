import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import type { ModuloCatalogo } from '@inclusivamente/shared';
import {
  faseSupports3dAr,
  getActiveFasesSequence,
  getDefaultModuloPlan,
  hasSavedModuloPlan,
  loadModuloPlan,
  reorderFases,
  saveModuloPlan
} from './modulePlan.ts';

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

const MODULO_EXEMPLO: ModuloCatalogo = {
  id: 'sistema-decimal',
  ordem: 4,
  titulo: '4. Sistema Decimal',
  subtitulo: 'Material Dourado, Ábaco e Ordem',
  corFundo: '#F6AD49',
  corBorda: '#D98B26',
  fases: [
    { id: 'decimal-dourado', titulo: 'Dezena e Unidade', descricao: 'Material Dourado 3D' },
    { id: 'decimal-abaco', titulo: 'Ábaco 3D', descricao: 'Representar no ábaco' },
    {
      id: 'decimal-ordem-1-4',
      titulo: 'Ordem: 1, 2, 3, 4',
      descricao: 'Ordenar números',
      subetapas: ['Crescente', 'Decrescente']
    }
  ]
};

describe('modulePlan - João Pedro Alcântara Barbosa (571390)', () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
      writable: true
    });
  });

  afterEach(() => {
    storage.clear();
  });

  it('1. identifica corretamente quais fases suportam 3D/AR', () => {
    assert.equal(faseSupports3dAr(MODULO_EXEMPLO.fases[0]), true);
    assert.equal(faseSupports3dAr(MODULO_EXEMPLO.fases[1]), true);
    assert.equal(faseSupports3dAr(MODULO_EXEMPLO.fases[2]), false);
  });

  it('2. cria plano padrão com todas as fases ativas, ritmo padrão e primeira subetapa', () => {
    const plan = getDefaultModuloPlan(MODULO_EXEMPLO);
    assert.equal(plan.moduloId, 'sistema-decimal');
    assert.equal(plan.ritmo, 'padrao');
    assert.equal(plan.fases.length, 3);
    assert.ok(plan.fases.every((f) => f.ativa));
    assert.equal(plan.fases[2].subetapa, 'Crescente');
  });

  it('3. persiste e recarrega plano customizado do localStorage', () => {
    const plan = getDefaultModuloPlan(MODULO_EXEMPLO);
    plan.ritmo = 'lento';
    plan.fases[1].ativa = false;
    saveModuloPlan('aluno-1', plan);

    const loaded = loadModuloPlan('aluno-1', MODULO_EXEMPLO);
    assert.equal(loaded.ritmo, 'lento');
    assert.equal(loaded.fases[1].ativa, false);
  });

  it('4. hasSavedModuloPlan retorna false antes de salvar e true após salvar', () => {
    assert.equal(hasSavedModuloPlan('aluno-2', 'sistema-decimal'), false);
    saveModuloPlan('aluno-2', getDefaultModuloPlan(MODULO_EXEMPLO));
    assert.equal(hasSavedModuloPlan('aluno-2', 'sistema-decimal'), true);
  });

  it('5. garante que ao menos 1 fase permaneça ativa mesmo tentando desativar todas', () => {
    const plan = getDefaultModuloPlan(MODULO_EXEMPLO);
    plan.fases = plan.fases.map((f) => ({ ...f, ativa: false }));
    saveModuloPlan('aluno-3', plan);

    const loaded = loadModuloPlan('aluno-3', MODULO_EXEMPLO);
    assert.equal(getActiveFasesSequence(loaded).length, 1);
    assert.equal(loaded.fases[0].ativa, true);
  });

  it('6. reordena fases corretamente sem mutar o array original', () => {
    const original = getDefaultModuloPlan(MODULO_EXEMPLO).fases;
    const reordered = reorderFases(original, 0, 2);
    assert.deepEqual(
      reordered.map((f) => f.faseId),
      ['decimal-abaco', 'decimal-ordem-1-4', 'decimal-dourado']
    );
    assert.equal(original[0].faseId, 'decimal-dourado');
  });

  it('7. ignora índices inválidos ou iguais em reorderFases', () => {
    const original = getDefaultModuloPlan(MODULO_EXEMPLO).fases;
    assert.deepEqual(reorderFases(original, 1, 1), original);
    assert.deepEqual(reorderFases(original, -1, 2), original);
    assert.deepEqual(reorderFases(original, 0, 99), original);
  });

  it('8. getActiveFasesSequence filtra somente fases ativas preservando a ordem', () => {
    const plan = getDefaultModuloPlan(MODULO_EXEMPLO);
    plan.fases = reorderFases(plan.fases, 2, 0);
    plan.fases[1].ativa = false;
    const active = getActiveFasesSequence(plan);
    assert.deepEqual(
      active.map((f) => f.faseId),
      ['decimal-ordem-1-4', 'decimal-abaco']
    );
  });

  it('9. recupera com segurança para o plano padrão quando o JSON no localStorage está corrompido', () => {
    storage.setItem('inclusivamente_module_plan_aluno-4', '{json-quebrado');
    const loaded = loadModuloPlan('aluno-4', MODULO_EXEMPLO);
    assert.equal(loaded.fases.length, 3);
    assert.equal(loaded.ritmo, 'padrao');
  });

  it('10. mescla novas fases adicionadas ao catálogo em planos antigos já salvos', () => {
    saveModuloPlan('aluno-5', {
      moduloId: 'sistema-decimal',
      modoVisual: 'mesa-3d',
      ritmo: 'padrao',
      fases: [{ faseId: 'decimal-dourado', ativa: true, subetapa: '' }]
    });
    const merged = loadModuloPlan('aluno-5', MODULO_EXEMPLO);
    assert.deepEqual(
      merged.fases.map((f) => f.faseId),
      ['decimal-dourado', 'decimal-abaco', 'decimal-ordem-1-4']
    );
  });
});