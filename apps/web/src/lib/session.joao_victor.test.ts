import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import type { PerfilAlunoDTO } from '@inclusivamente/shared';
import {
  getLocalAlunos,
  getSavedAluno,
  isOnboardingDone,
  markOnboardingDone,
  removeLocalAluno,
  saveLocalAluno,
  saveSelectedAluno
} from './session.ts';
import { hasPendingProgressSync, readLocalProgressCache } from './progressSync.ts';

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

const ALUNO_A: PerfilAlunoDTO = {
  id: 'local-1',
  nomeApelido: 'Léo',
  faixaEtaria: '6-7',
  avatarId: 'coruja',
  criadoEm: '2026-12-01T10:00:00.000Z'
};

const ALUNO_B: PerfilAlunoDTO = {
  id: 'local-2',
  nomeApelido: 'Bia',
  faixaEtaria: '8-9',
  avatarId: 'panda',
  criadoEm: '2026-12-01T11:00:00.000Z'
};

describe('session e progressSync - João Victor Barros (564820)', () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    Object.defineProperty(globalThis, 'window', {
      value: globalThis,
      configurable: true,
      writable: true
    });
    Object.defineProperty(globalThis, 'localStorage', {
      value: storage,
      configurable: true,
      writable: true
    });
  });

  afterEach(() => {
    storage.clear();
  });

  it('1. retorna null em getSavedAluno quando nenhum perfil foi selecionado', () => {
    assert.equal(getSavedAluno(), null);
  });

  it('2. salva e recupera corretamente o perfil do aluno selecionado', () => {
    saveSelectedAluno(ALUNO_A);
    assert.deepEqual(getSavedAluno(), ALUNO_A);
  });

  it('3. remove o perfil selecionado quando saveSelectedAluno recebe null', () => {
    saveSelectedAluno(ALUNO_A);
    saveSelectedAluno(null);
    assert.equal(getSavedAluno(), null);
  });

  it('4. adiciona perfis locais e mantém o mais recente no início da lista', () => {
    saveLocalAluno(ALUNO_A);
    const updated = saveLocalAluno(ALUNO_B);
    assert.deepEqual(
      updated.map((a) => a.id),
      ['local-2', 'local-1']
    );
    assert.equal(getLocalAlunos().length, 2);
  });

  it('5. evita duplicatas ao atualizar um perfil local já existente', () => {
    saveLocalAluno(ALUNO_A);
    const updated = saveLocalAluno({ ...ALUNO_A, nomeApelido: 'Leonardo' });
    assert.equal(updated.length, 1);
    assert.equal(updated[0].nomeApelido, 'Leonardo');
  });

  it('6. remove corretamente um perfil local pelo id', () => {
    saveLocalAluno(ALUNO_A);
    saveLocalAluno(ALUNO_B);
    const remaining = removeLocalAluno('local-1');
    assert.deepEqual(
      remaining.map((a) => a.id),
      ['local-2']
    );
  });

  it('7. controla corretamente o estado de conclusão do onboarding', () => {
    assert.equal(isOnboardingDone(), false);
    markOnboardingDone();
    assert.equal(isOnboardingDone(), true);
  });

  it('8. lida com JSON inválido no localStorage sem lançar exceção', () => {
    storage.setItem('inclusivamente_selected_aluno', '{invalido');
    storage.setItem('inclusivamente_local_alunos', '{invalido');
    assert.equal(getSavedAluno(), null);
    assert.deepEqual(getLocalAlunos(), []);
  });

  it('9. lê corretamente o cache local de progresso por aluno', () => {
    const sample = {
      'numeros-associacao:numeros-tracar-1': {
        exemplosConcluidos: 4,
        concluido: true,
        atualizadoEm: '2026-12-01T12:00:00.000Z'
      }
    };
    storage.setItem('inclusivamente_progress_local-1', JSON.stringify(sample));
    const cache = readLocalProgressCache('local-1');
    assert.equal(cache['numeros-associacao:numeros-tracar-1'].concluido, true);
    assert.deepEqual(readLocalProgressCache('inexistente'), {});
  });

  it('10. identifica quando há itens pendentes na fila de sincronização offline', () => {
    assert.equal(hasPendingProgressSync(), false);
    storage.setItem(
      'inclusivamente_progress_pending_sync',
      JSON.stringify([{ alunoId: 'local-1', moduloId: 'seriacao', faseId: 'seriacao-sim-nao' }])
    );
    assert.equal(hasPendingProgressSync(), true);
  });
});
