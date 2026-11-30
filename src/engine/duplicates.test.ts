import { describe, expect, it } from 'vitest';
import { duplicateHints } from './duplicates';

const at = (ms: number) => ({ toMillis: () => ms });

describe('fichas que parecem repetidas (30/11)', () => {
  it('mesmos nomes em qualquer ordem (sem acento), a mais antiga fica', () => {
    const h = duplicateHints([
      { id: 'novo', cityName: 'Natal', firstNames: ['Leo', 'Ana'], createdAt: at(20) },
      { id: 'velho', cityName: 'Recife', firstNames: ['Ána', 'Leo'], createdAt: at(10) },
      { id: 'outro', cityName: 'Belém', firstNames: ['Bia'], createdAt: at(5) },
    ]);
    expect(h).toEqual([{ keepId: 'velho', fromId: 'novo', reason: 'mesmos nomes (Ána e Leo)' }]);
  });
  it('mesmo personagem também é pista; o mesmo par não repete', () => {
    const h = duplicateHints([
      {
        id: 'a',
        cityName: 'A',
        avatar: { character: 'menina-01' },
        firstNames: ['Ana'],
        createdAt: at(1),
      },
      {
        id: 'b',
        cityName: 'B',
        avatar: { character: 'menina-01' },
        firstNames: ['Ana'],
        createdAt: at(2),
      },
    ]);
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({ keepId: 'a', fromId: 'b' });
  });
});
