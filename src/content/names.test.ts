import { describe, expect, it } from 'vitest';
import { formatFirstNames, parseFirstNames } from './names';

describe('primeiro nome dos alunos (30/11)', () => {
  it('aceita só o primeiro nome, 1 ou 2 alunos, e arruma maiúscula', () => {
    expect(parseFirstNames(['ana', ' LEO '])).toEqual(['Ana', 'Leo']);
    expect(parseFirstNames(['João'])).toEqual(['João']);
    expect(parseFirstNames(['Ana-Clara', ''])).toEqual(['Ana-Clara']);
  });
  it('recusa sobrenome, número, vazio e mais de 2', () => {
    expect(parseFirstNames(['Ana Souza'])).toBeNull();
    expect(parseFirstNames(['Ana1'])).toBeNull();
    expect(parseFirstNames([])).toBeNull();
    expect(parseFirstNames(['A'])).toBeNull();
    expect(parseFirstNames(['Ana', 'Leo', 'Bia'])).toBeNull();
    expect(parseFirstNames('Ana')).toBeNull();
  });
  it('mostra "Ana e Leo"', () => {
    expect(formatFirstNames(['Ana', 'Leo'])).toBe('Ana e Leo');
    expect(formatFirstNames(undefined)).toBe('');
  });
});
