import { describe, expect, it } from 'vitest';
import type { PlayerDoc } from '@/types/domain';
import {
  balancedSide,
  effectiveEpisode,
  finishedTeams,
  firstLockId,
  freshEpisodeFields,
  groupByEpisode,
  groupPhase,
  inOtherEpisode,
  machineMatchIdFor,
  promotionPlan,
  withEpisode,
} from './episodeSwitch';

const progress = (over: Partial<PlayerDoc['progress']> = {}) =>
  ({
    lockIndex: 3,
    locksOpenedAt: [null, null, null],
    vaultSolvedAt: null,
    eventResult: 'ok',
    jailUntil: null,
    heardTransmission: true,
    ...over,
  }) as PlayerDoc['progress'];

describe('trocar de episódio na mesma sessão (30/11)', () => {
  it('episódio efetivo: o da dupla, senão o da turma', () => {
    expect(effectiveEpisode({ episodeOverride: 'ep2' }, 'ep1')).toBe('ep2');
    expect(effectiveEpisode({ episodeOverride: null }, 'ep1')).toBe('ep1');
    expect(effectiveEpisode(undefined, 'ep1')).toBe('ep1');
    expect(inOtherEpisode({ episodeOverride: 'ep1' }, 'ep1')).toBe(false);
    expect(inOtherEpisode({ episodeOverride: 'ep3' }, 'ep1')).toBe(true);
  });

  it('ids do robô e do bônus da 1ª dupla separados por episódio', () => {
    expect(machineMatchIdFor('t1', 'ep2')).toBe('maq_t1_ep2');
    expect(withEpisode('pvp_a_b', 'ep2')).toBe('pvp_a_b_ep2');
    expect(withEpisode('pvp_a_b_ep2', 'ep2')).toBe('pvp_a_b_ep2');
    expect(firstLockId(0, 'ep1')).toBe('ep1-lock1');
    expect(firstLockId(2, 'ep2')).toBe('ep2-lock3');
  });

  it('episódio novo recomeça tudo, menos pontos do dia e o alarme', () => {
    const f = freshEpisodeFields('ep2', 'ep1', { progress: progress() });
    expect(f).toMatchObject({
      episodeOverride: 'ep2',
      phaseOverride: 'planning',
      side: null,
      matchId: null,
      hints: {},
      solvedCount: 0,
      abilities: { owned: [], used: [] },
    });
    expect(f.progress).toMatchObject({ lockIndex: 0, eventResult: 'ok', heardTransmission: false });
    expect(f).not.toHaveProperty('episodePoints');
    // voltar para o episódio da turma limpa o campo
    expect(freshEpisodeFields('ep1', 'ep1', { progress: progress() }).episodeOverride).toBeNull();
  });

  it('agrupa por episódio: a turma primeiro, depois a ordem da temporada', () => {
    const ps = [
      { teamId: 'a', episodeOverride: 'ep3' },
      { teamId: 'b', episodeOverride: null },
      { teamId: 'c', episodeOverride: 'ep2' },
      { teamId: 'd', episodeOverride: 'ep2' },
    ];
    const g = groupByEpisode(ps, 'ep1', ['ep1', 'ep2', 'ep3']);
    expect(g.map((x) => [x.episodeId, x.players.map((p) => p.teamId)])).toEqual([
      ['ep1', ['b']],
      ['ep2', ['c', 'd']],
      ['ep3', ['a']],
    ]);
  });

  it('fase do grupo, lado equilibrado e quem terminou', () => {
    expect(groupPhase([{ phaseOverride: 'locks' }, { phaseOverride: 'locks' }])).toBe('locks');
    expect(groupPhase([{ phaseOverride: 'locks' }, { phaseOverride: 'vault' }])).toBeNull();
    expect(balancedSide([{ side: 'red' }, { side: null }])).toBe('blue');
    expect(balancedSide([{ side: 'blue' }])).toBe('red');
    const done = finishedTeams([
      { side: 'red', progress: progress({ vaultSolvedAt: {} as never }) },
      { side: 'blue', progress: progress() },
      { side: null, progress: progress({ vaultSolvedAt: {} as never }) },
    ]);
    expect(done).toHaveLength(1);
  });

  it('turma toda em outro episódio: a sessão vira esse episódio (fase mais atrasada)', () => {
    expect(
      promotionPlan(
        [
          { teamId: 'a', episodeOverride: 'ep3', phaseOverride: 'locks' },
          { teamId: 'b', episodeOverride: 'ep3', phaseOverride: 'planning' },
        ],
        'ep2',
      ),
    ).toEqual({ episodeId: 'ep3', phase: 'planning', overrides: { a: 'locks', b: null } });
    // ainda tem dupla no episódio da sessão, ou duplas em episódios diferentes
    expect(
      promotionPlan(
        [
          { teamId: 'a', episodeOverride: 'ep3', phaseOverride: 'locks' },
          { teamId: 'b', episodeOverride: null, phaseOverride: null },
        ],
        'ep2',
      ),
    ).toBeNull();
    expect(
      promotionPlan(
        [
          { teamId: 'a', episodeOverride: 'ep3', phaseOverride: 'locks' },
          { teamId: 'b', episodeOverride: 'ep4', phaseOverride: 'locks' },
        ],
        'ep2',
      ),
    ).toBeNull();
    expect(promotionPlan([], 'ep2')).toBeNull();
  });
});
