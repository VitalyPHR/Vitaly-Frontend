import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/features/auth/authError.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext },
});
const moduleSource = outputText.replace("from 'axios'", `from '${import.meta.resolve('axios')}'`);
const { authErrorMessage } = await import(`data:text/javascript;base64,${Buffer.from(moduleSource).toString('base64')}`);

function responseError(status, data) {
  return { isAxiosError: true, response: { status, data } };
}

test('auth errors prioritize rate limits over raw server messages', () => {
  const message = authErrorMessage(responseError(429, { detail: 'Throttled' }), 'Falha');
  assert.equal(message, 'Muitas tentativas. Tente novamente em alguns minutos.');
});

test('auth errors show nested form errors and hide unexpected server details', () => {
  const duplicate = responseError(400, { email: [{ email: 'E-mail já cadastrado.' }] });
  assert.equal(authErrorMessage(duplicate, 'Falha'), 'E-mail já cadastrado.');
  assert.equal(authErrorMessage(responseError(500, { detail: 'Internals' }), 'Falha'), 'Falha');
  assert.match(authErrorMessage(responseError(503, { code: 'social_unavailable' }), 'Falha'), /Google/);
});
