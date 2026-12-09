import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken
} from './security.js';

describe('security - Ricardo Coimbra Bacelar Filho (567402)', () => {
  const SECRET = 'segredo-teste-inclusivamente-2026';

  it('1. hashPassword gera formato salt:hash hexadecimal válido', async () => {
    const hashed = await hashPassword('SenhaSegura123');
    const parts = hashed.split(':');
    assert.equal(parts.length, 2);
    assert.equal(parts[0].length, 32);
    assert.equal(parts[1].length, 128);
  });

  it('2. hashPassword gera hashes distintos para a mesma senha devido ao salt aleatório', async () => {
    const h1 = await hashPassword('MesmaSenha');
    const h2 = await hashPassword('MesmaSenha');
    assert.notEqual(h1, h2);
  });

  it('3. verifyPassword retorna true para senha correspondente ao hash', async () => {
    const hashed = await hashPassword('MatematicaAcessivel!');
    assert.equal(await verifyPassword('MatematicaAcessivel!', hashed), true);
  });

  it('4. verifyPassword retorna false para senha incorreta', async () => {
    const hashed = await hashPassword('MatematicaAcessivel!');
    assert.equal(await verifyPassword('OutraSenhaQualquer', hashed), false);
  });

  it('5. verifyPassword retorna false para hash malformado ou sem separador', async () => {
    assert.equal(await verifyPassword('abc', 'hash-sem-dois-pontos'), false);
    assert.equal(await verifyPassword('abc', ':sem-salt'), false);
    assert.equal(await verifyPassword('abc', 'salt:abcd'), false);
  });

  it('6. signSessionToken gera token no formato payload.assinatura e verifySessionToken valida', () => {
    const token = signSessionToken({ sub: 'edu-1', email: 'prof@escola.edu.br' }, SECRET, 300);
    assert.equal(token.split('.').length, 2);
    const payload = verifySessionToken(token, SECRET);
    assert.ok(payload);
    assert.equal(payload.sub, 'edu-1');
    assert.equal(payload.email, 'prof@escola.edu.br');
  });

  it('7. verifySessionToken rejeita token assinado com segredo diferente', () => {
    const token = signSessionToken({ sub: 'edu-2', email: 'a@b.com' }, SECRET, 300);
    assert.equal(verifySessionToken(token, 'outro-segredo'), null);
  });

  it('8. verifySessionToken rejeita token com assinatura adulterada', () => {
    const token = signSessionToken({ sub: 'edu-3', email: 'a@b.com' }, SECRET, 300);
    const [encoded, sig] = token.split('.');
    const tampered = `${encoded}.${sig.slice(0, -1)}${sig.endsWith('A') ? 'B' : 'A'}`;
    assert.equal(verifySessionToken(tampered, SECRET), null);
  });

  it('9. verifySessionToken rejeita token expirado', () => {
    const expired = signSessionToken({ sub: 'edu-4', email: 'a@b.com' }, SECRET, -10);
    assert.equal(verifySessionToken(expired, SECRET), null);
  });

  it('10. verifySessionToken rejeita strings vazias ou malformadas', () => {
    assert.equal(verifySessionToken('', SECRET), null);
    assert.equal(verifySessionToken('token-invalido', SECRET), null);
    assert.equal(verifySessionToken('parte1.', SECRET), null);
  });
});
