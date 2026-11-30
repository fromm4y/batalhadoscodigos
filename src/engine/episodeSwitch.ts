/**
 * Trocar de episódio na mesma sessão (pedido da May, 30/11): a dupla que terminou o episódio
 * passa para o próximo enquanto a turma continua no dela. O episódio da dupla é
 * `players.episodeOverride ?? session.episodeId`; a fase é a própria (`phaseOverride`), liberada
 * pela Narradora por grupo (RN-05: nada abre sozinho). Funções puras (sem Firebase).
 */
import type { Phase, PlayerDoc, Side } from '../types/domain';

type P = Pick<PlayerDoc, 'episodeOverride'>;

/** Episódio que a dupla está jogando agora. */
export function effectiveEpisode(p: P | null | undefined, sessionEpisodeId: string): string {
  return p?.episodeOverride || sessionEpisodeId;
}

/** A dupla está num episódio diferente do da turma. */
export function inOtherEpisode(p: P | null | undefined, sessionEpisodeId: string): boolean {
  return effectiveEpisode(p, sessionEpisodeId) !== sessionEpisodeId;
}

/** Confronto contra a máquina: `maq_{dupla}` no episódio da turma, `maq_{dupla}_{ep}` nos outros. */
export function machineMatchIdFor(teamId: string, episodeId: string, sessionEpisodeId: string) {
  return episodeId === sessionEpisodeId ? `maq_${teamId}` : `maq_${teamId}_${episodeId}`;
}

/** Bônus da 1ª dupla a abrir o cadeado: cada episódio tem a sua corrida. */
export function firstLockId(index: number, episodeId: string, sessionEpisodeId: string) {
  const n = `lock${index + 1}`;
  return episodeId === sessionEpisodeId ? n : `${episodeId}-${n}`;
}

/**
 * Campos da dupla ao começar o episódio novo: progresso, dicas, erros, habilidades e carta
 * recomeçam; pontos do dia (`episodePoints`) continuam somando. O resultado do alarme do museu
 * fica (o alarme é um só por sessão). Volta para o planejamento do episódio novo.
 */
export function freshEpisodeFields(
  target: string,
  sessionEpisodeId: string,
  prev: Pick<PlayerDoc, 'progress'>,
): Record<string, unknown> {
  return {
    episodeOverride: target === sessionEpisodeId ? null : target,
    phaseOverride: 'planning' satisfies Phase,
    side: null,
    mode: null,
    matchId: null,
    progress: {
      lockIndex: 0,
      locksOpenedAt: [null, null, null],
      vaultSolvedAt: null,
      eventResult: prev.progress.eventResult ?? 'pending',
      jailUntil: null,
      heardTransmission: false,
      step: 0,
      vaultStep: 0,
    },
    hints: {},
    misses: {},
    bonusSolvedAt: null,
    equippedCard: null,
    cardUses: 0,
    cardBoost: null,
    helpUsed: false,
    reinforcedBy: null,
    abilities: { owned: [], used: [] },
    solvedCount: 0,
    finishedAt: null,
  };
}

/** Grupos de duplas por episódio (o da turma primeiro, depois na ordem da temporada). */
export function groupByEpisode<T extends P & { teamId: string }>(
  players: readonly T[],
  sessionEpisodeId: string,
  order: readonly string[],
): { episodeId: string; players: T[] }[] {
  const by = new Map<string, T[]>();
  for (const p of players) {
    const ep = effectiveEpisode(p, sessionEpisodeId);
    by.set(ep, [...(by.get(ep) ?? []), p]);
  }
  const rank = (ep: string) =>
    ep === sessionEpisodeId ? -1 : order.indexOf(ep) === -1 ? 99 : order.indexOf(ep);
  return [...by.entries()]
    .map(([episodeId, list]) => ({ episodeId, players: list }))
    .sort((a, b) => rank(a.episodeId) - rank(b.episodeId));
}

/** A fase do grupo: a de todas as duplas, se for a mesma; senão `null` (grupo misturado). */
export function groupPhase(players: readonly Pick<PlayerDoc, 'phaseOverride'>[]): Phase | null {
  const phases = new Set(players.map((p) => p.phaseOverride ?? null));
  return phases.size === 1 ? ([...phases][0] ?? null) : null;
}

/** Lado para quem não escolheu: o que tem menos gente no grupo (empate = Bando). */
export function balancedSide(players: readonly Pick<PlayerDoc, 'side'>[]): Side {
  const red = players.filter((p) => p.side === 'red').length;
  const blue = players.filter((p) => p.side === 'blue').length;
  return blue < red ? 'blue' : 'red';
}

/** Duplas que já terminaram o episódio (abriram o Cofre): candidatas a passar para o próximo. */
export function finishedTeams<T extends Pick<PlayerDoc, 'progress' | 'side'>>(players: T[]): T[] {
  return players.filter((p) => !!p.side && !!p.progress.vaultSolvedAt);
}
