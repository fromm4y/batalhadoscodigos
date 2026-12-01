import { describe, expect, it } from 'vitest';
import type { PlayerDoc } from '@/types/domain';
import { loadEpisode } from '@/content/episodes';
import { whereStopped } from './whereStopped';

const player = (over: Partial<PlayerDoc> = {}, prog: Partial<PlayerDoc['progress']> = {}) =>
  ({
    side: 'red',
    hints: {},
    misses: {},
    bonusSolvedAt: null,
    phaseOverride: null,
    progress: {
      lockIndex: 0,
      locksOpenedAt: [null, null, null],
      vaultSolvedAt: null,
      eventResult: 'pending',
      jailUntil: null,
      heardTransmission: false,
      step: 0,
      vaultStep: 0,
      ...prog,
    },
    ...over,
  }) as PlayerDoc;

describe('onde a dupla parou (01/12)', async () => {
  const ep = await loadEpisode('ep1');

  it('no meio de um cadeado: qual, a etapa, o nome do desafio, dicas e erros', () => {
    const key = ep!.sides.red.locks[1]!.stage2!.key;
    const w = whereStopped(
      'locks',
      player({ hints: { [key]: 1 }, misses: { [key]: 2 } }, { lockIndex: 1, step: 1 }),
      ep,
      'B',
    );
    expect(w.headline).toMatch(/^Cadeado 2 · etapa 2 de 2 — “.+”$/);
    expect(w.detail).toBe('💡 usou a Dica 1 · ❌ 2 erros neste desafio');
    expect(w.trail.map((t) => t.state)).toEqual(['done', 'current', 'todo', 'todo', 'todo']);
  });

  it('Cofre sem todos os cadeados, Cofre aberto e missão bônus', () => {
    expect(whereStopped('vault', player({}, { lockIndex: 2 }), ep, 'B').headline).toMatch(
      /^Cofre · etapa 1 de 2 — “.+” \(chegou com 2 de 3 cadeados\)$/,
    );
    const done = { lockIndex: 3 as const, vaultSolvedAt: {} as never };
    expect(whereStopped('vault', player({}, done), ep, 'B').headline).toBe(
      'Abriu o Cofre! Agora na missão bônus',
    );
    const all = whereStopped('end', player({ bonusSolvedAt: {} as never }, done), ep, 'B');
    expect(all.headline).toBe('Terminou tudo: Cofre e missão bônus 🌟');
    expect(all.trail.every((t) => t.state === 'done')).toBe(true);
  });

  it('fases sem desafio e fase própria da dupla', () => {
    expect(whereStopped('lobby', player(), ep, 'B').headline).toBe('No lobby, esperando começar');
    expect(whereStopped('planning', player({ side: null }), ep, 'B').headline).toBe(
      'Planejamento · escolhendo o lado',
    );
    expect(whereStopped('locks', player({}, { lockIndex: 3 }), ep, 'B').headline).toBe(
      'Abriu os 3 cadeados · esperando o Cofre',
    );
    // a turma está nos cadeados, mas esta dupla está no Cofre (fase própria)
    expect(
      whereStopped('locks', player({ phaseOverride: 'vault' }, { lockIndex: 3 }), ep, 'B').headline,
    ).toMatch(/^Cofre · etapa 1 de 2/);
    expect(whereStopped('end', player({}, { lockIndex: 1 }), ep, 'B').headline).toBe(
      'Fim do episódio · 1 de 3 cadeados, Cofre fechado',
    );
  });
});
