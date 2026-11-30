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

/**
 * Confronto contra a máquina: sempre `maq_{dupla}_{ep}` (30/11). Assim a sessão pode trocar de
 * episódio sem esbarrar no confronto do episódio anterior.
 */
export function machineMatchIdFor(teamId: string, episodeId: string) {
  return `maq_${teamId}_${episodeId}`;
}

/** Id de confronto formado pela Narradora, com o episódio no fim (`pvp_a_b_ep2`). */
export function withEpisode(matchId: string, episodeId: string) {
  return matchId.endsWith(`_${episodeId}`) ? matchId : `${matchId}_${episodeId}`;
}

/** Bônus da 1ª dupla a abrir o cadeado: cada episódio tem a sua corrida (`ep2-lock1`). */
export function firstLockId(index: number, episodeId: string) {
  return `${episodeId}-lock${index + 1}`;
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

const PHASE_ORDER: Phase[] = ['lobby', 'planning', 'locks', 'vault', 'end'];

/**
 * A turma toda está num episódio diferente do da sessão: a sessão passa a ser desse episódio
 * (30/11). A fase da sessão é a mais atrasada do grupo; quem está em outra fase fica com a
 * própria (`phaseOverride`). `null` se ainda há duplas no episódio da sessão ou em vários.
 */
export function promotionPlan(
  players: readonly (Pick<PlayerDoc, 'episodeOverride' | 'phaseOverride'> & { teamId: string })[],
  sessionEpisodeId: string,
): { episodeId: string; phase: Phase; overrides: Record<string, Phase | null> } | null {
  if (!players.length) return null;
  const eps = new Set(players.map((p) => effectiveEpisode(p, sessionEpisodeId)));
  if (eps.size !== 1) return null;
  const episodeId = [...eps][0]!;
  if (episodeId === sessionEpisodeId) return null;
  const phaseOf = (p: Pick<PlayerDoc, 'phaseOverride'>) => p.phaseOverride ?? 'planning';
  const phase = players
    .map(phaseOf)
    .reduce((a, b) => (PHASE_ORDER.indexOf(b) < PHASE_ORDER.indexOf(a) ? b : a));
  const overrides = Object.fromEntries(
    players.map((p) => [p.teamId, phaseOf(p) === phase ? null : phaseOf(p)]),
  );
  return { episodeId, phase, overrides };
}
