/**
 * Operações de confronto feitas pela Narradora (SPEC 7.4, 7.5): formar confrontos (RN-12),
 * vantagem do Cofre (RN-18) e resultado no fim (RN-20).
 */
import {
  collection,
  doc,
  getDocs,
  getDocsFromServer,
  runTransaction,
  serverTimestamp,
  Timestamp,
  writeBatch,
  type Firestore,
  type Transaction,
} from 'firebase/firestore';
import { addBadges, addStamp, badgesEarned, stampResult } from '@/engine/badges';
import { addCard, cardsToGrant } from '@/engine/cards';
import { resolveChallenge } from '@/engine/challenges';
import { needsTransmission } from '@/engine/progress';
import type { Episode } from '@/content/types';
import {
  COOP_CLASS_SIDE,
  COOP_MACHINE_SIDE,
  COOP_MATCH_ID,
  coopEndAwards,
  newCoopState,
} from '@/engine/coop';
import { effectiveEpisode, inOtherEpisode, withEpisode } from '@/engine/episodeSwitch';
import { formMatches, leader, resolveByBar } from '@/engine/match';
import { applyDelta, POINTS } from '@/engine/scoring';
import { newMatchDoc } from '@/features/game/actions';
import { getFirebase } from '@/lib/firebase';
import type { Level, LedgerReason, MatchDoc, PlayerDoc, SessionDoc, TeamDoc } from '@/types/domain';

export type Ctx = { sessionId: string; session: SessionDoc; uid: string };

/** Lança pontos numa transação (ledger com `by: uid` da Narradora + total, RN-22/24). */
export async function awardPoints(
  tx: Transaction,
  db: Firestore,
  c: Ctx,
  awards: { teamId: string; reason: LedgerReason; delta: number }[],
) {
  const teamRefs = awards.map((a) => doc(db, 'classes', c.session.classId, 'teams', a.teamId));
  const playerRefs = awards.map((a) => doc(db, 'sessions', c.sessionId, 'players', a.teamId));
  const teams = await Promise.all(teamRefs.map((r) => tx.get(r)));
  const players = await Promise.all(playerRefs.map((r) => tx.get(r)));
  return () =>
    awards.forEach((a, i) => {
      const t = teams[i]!.data() as TeamDoc | undefined;
      const p = players[i]!.data() as PlayerDoc | undefined;
      if (!t || !p) return;
      const total = applyDelta(t.totalPoints, a.delta);
      const effective = total - t.totalPoints;
      if (!effective) return;
      tx.set(doc(collection(db, 'classes', c.session.classId, 'teams', a.teamId, 'ledger')), {
        sessionId: c.sessionId,
        // 30/11: o episódio que a dupla joga (pode ser outro que o da turma)
        episodeId: effectiveEpisode(p, c.session.episodeId),
        delta: effective,
        reason: a.reason,
        at: serverTimestamp(),
        by: c.uid,
      });
      tx.update(teamRefs[i]!, { totalPoints: total });
      tx.update(playerRefs[i]!, { episodePoints: p.episodePoints + effective });
    });
}

/** "Formar confrontos" (RN-12): cria os confrontos, liga cada dupla ao seu e dá o bônus de lado vazio. */
export async function formSessionMatches(c: Ctx): Promise<{ matches: number; bonus: number }> {
  const { db } = getFirebase();
  const playersSnap = await getDocs(collection(db, 'sessions', c.sessionId, 'players'));
  // 30/11: quem está em outro episódio joga contra a máquina no grupo dele
  const players = playersSnap.docs
    .map((d) => d.data() as PlayerDoc)
    .filter((p) => !p.matchId && !inOtherEpisode(p, c.session.episodeId));
  const formation = formMatches(
    players.map((p) => ({ teamId: p.teamId, side: p.side, mode: p.mode ?? null })),
  );
  const batch = writeBatch(db);
  for (const plain of formation.matches) {
    // 30/11: id e campo com o episódio (a sessão pode trocar de episódio no meio da aula)
    const m = { ...plain, id: withEpisode(plain.id, c.session.episodeId) };
    batch.set(doc(db, 'sessions', c.sessionId, 'matches', m.id), {
      ...newMatchDoc(m.redTeamId, m.blueTeamId, m.machineSide),
      episodeId: c.session.episodeId,
    });
    for (const [teamId, side] of [
      [m.redTeamId, 'red'],
      [m.blueTeamId, 'blue'],
    ] as const) {
      if (teamId)
        batch.update(doc(db, 'sessions', c.sessionId, 'players', teamId), { matchId: m.id, side });
    }
  }
  batch.update(doc(db, 'sessions', c.sessionId), { matchesFormed: true });
  await batch.commit();

  if (formation.sideBonus.length) {
    await runTransaction(db, async (tx) => {
      const apply = await awardPoints(
        tx,
        db,
        c,
        formation.sideBonus.map((teamId) => ({
          teamId,
          reason: 'side_bonus',
          delta: POINTS.side_bonus,
        })),
      );
      apply();
    });
  }
  return { matches: formation.matches.length, bonus: formation.sideBonus.length };
}

/**
 * Ep. 5 (RN-C1/C2): "Formar a Aliança". Um único confronto `coop` (turma × máquina) com todas as
 * duplas; cada dupla vai para o lado da turma. Quem chegar depois entra sozinha (`joinAlliance`).
 */
export async function formAlliance(
  c: Ctx,
  onlyTeams?: string[],
  episodeId: string = c.session.episodeId,
): Promise<{ teams: number }> {
  const { db } = getFirebase();
  const playersSnap = await getDocs(collection(db, 'sessions', c.sessionId, 'players'));
  // 30/11: `onlyTeams` = um grupo que está em outro episódio (a Aliança é só dele)
  const teams = onlyTeams
    ? onlyTeams
    : playersSnap.docs
        .map((d) => d.data() as PlayerDoc)
        .filter((p) => !inOtherEpisode(p, c.session.episodeId))
        .map((p) => p.teamId);
  const ref = doc(db, 'sessions', c.sessionId, 'matches', COOP_MATCH_ID);
  await runTransaction(db, async (tx) => {
    const cur = (await tx.get(ref)).data() as MatchDoc | undefined;
    if (cur) {
      const coop = cur.coop ?? newCoopState();
      tx.update(ref, { coop: { ...coop, teams: [...new Set([...coop.teams, ...teams])] } });
    } else {
      tx.set(ref, {
        ...newMatchDoc(null, null, COOP_MACHINE_SIDE),
        coop: newCoopState(teams),
        episodeId,
      });
    }
    for (const teamId of teams)
      tx.update(doc(db, 'sessions', c.sessionId, 'players', teamId), {
        matchId: COOP_MATCH_ID,
        side: COOP_CLASS_SIDE,
      });
    if (!onlyTeams) tx.update(doc(db, 'sessions', c.sessionId), { matchesFormed: true });
  });
  return { teams: teams.length };
}

/** RN-18: ao liberar o Cofre, quem está à frente na barra ganha a vantagem (Dica 1 grátis). */
export async function markVaultLeaders(c: Ctx, onlyMatchIds?: string[]): Promise<void> {
  const { db } = getFirebase();
  const matches = await getDocs(collection(db, 'sessions', c.sessionId, 'matches'));
  const batch = writeBatch(db);
  for (const m of matches.docs) {
    const data = m.data() as MatchDoc;
    if (!inScope(m.id, data, c, onlyMatchIds)) continue;
    if (!data.winner) batch.update(m.ref, { vaultLeader: leader(data.bar) });
  }
  await batch.commit();
}

/**
 * RN-20: ao liberar o fim, confrontos sem Cofre resolvido são decididos pela barra
 * (+5 para o vencedor humano; empate = +2 para cada dupla). A máquina não pontua (RN-23).
 */
/**
 * 30/11: os botões da TURMA mexem só nos confrontos do episódio da turma; os de um grupo em outro
 * episódio passam a lista dos confrontos dele.
 */
function inScope(id: string, m: MatchDoc, c: Ctx, only?: string[]): boolean {
  if (only) return only.includes(id);
  return !m.episodeId || m.episodeId === c.session.episodeId;
}

export async function resolveOpenMatches(
  c: Ctx,
  onlyMatchIds?: string[],
): Promise<{
  resolved: number;
  winners: Record<string, MatchDoc['winner']>;
  leaders: Record<string, MatchDoc['vaultLeader']>;
}> {
  const { db } = getFirebase();
  const matches = await getDocsFromServer(collection(db, 'sessions', c.sessionId, 'matches'));
  let resolved = 0;
  // Resultado final de cada confronto, lido DENTRO da transação (sem cache): as cartas usam isto.
  const winners: Record<string, MatchDoc['winner']> = {};
  // quem estava na frente ao liberar o Cofre (selo Virada)
  const leaders: Record<string, MatchDoc['vaultLeader']> = {};
  for (const m of matches.docs) {
    if (!inScope(m.id, m.data() as MatchDoc, c, onlyMatchIds)) continue;
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(m.ref);
      const data = snap.data() as MatchDoc | undefined;
      if (!data) return;
      leaders[m.id] = data.vaultLeader ?? null;
      if (data.coop) {
        // RN-C6: o Cofre não decidiu (nem a turma nem a máquina chegaram): vale a barra;
        // e TODAS as duplas da Aliança ganham +5 (turma venceu) ou +2 (participação).
        const winner = data.winner ?? resolveByBar(data.bar);
        winners[m.id] = winner;
        if (data.coopAwarded) return;
        const apply = await awardPoints(tx, db, c, coopEndAwards(data.coop, winner));
        tx.update(m.ref, {
          winner,
          coopAwarded: true,
          ...(data.winner ? {} : { resolvedAt: serverTimestamp() }),
        });
        apply();
        resolved++;
        return;
      }
      if (data.winner) {
        winners[m.id] = data.winner;
        return;
      }
      const winner = resolveByBar(data.bar);
      winners[m.id] = winner;
      const humans = [
        { teamId: data.redTeamId, side: 'red' as const },
        { teamId: data.blueTeamId, side: 'blue' as const },
      ].filter((h): h is { teamId: string; side: 'red' | 'blue' } => !!h.teamId);
      const awards =
        winner === 'draw'
          ? humans.map((h) => ({ teamId: h.teamId, reason: 'draw' as const, delta: POINTS.draw }))
          : humans
              .filter((h) => h.side === winner)
              .map((h) => ({
                teamId: h.teamId,
                reason: 'vault_win' as const,
                delta: POINTS.vault_win,
              }));
      const apply = await awardPoints(tx, db, c, awards);
      tx.update(m.ref, { winner, resolvedAt: serverTimestamp() });
      apply();
      resolved++;
    });
  }
  return { resolved, winners, leaders };
}

/**
 * SPEC-02 C2 + pedido da May (16/11): ao liberar o fim, toda dupla que jogou ganha a carta do
 * episódio no inventário (`teams.cards`); dourada se venceu o confronto. Roda depois de
 * `resolveOpenMatches`, para os vencedores já estarem decididos. Idempotente.
 */
export async function grantEpisodeCards(
  c: Ctx,
  winners: Record<string, MatchDoc['winner']>,
  extra: {
    leaders: Record<string, MatchDoc['vaultLeader']>;
    episode: Episode | null;
    level: Level | null;
    seasonEpisodes: string[];
    /** 30/11: episódio das cartas (sem o campo = o da turma) */
    episodeId?: string;
  },
  /** 30/11: só estas duplas (um grupo em outro episódio, ou a dupla que passou de episódio) */
  onlyTeams?: string[],
): Promise<number> {
  const { db } = getFirebase();
  const playersSnap = await getDocsFromServer(collection(db, 'sessions', c.sessionId, 'players'));
  const ep = extra.episodeId ?? c.session.episodeId;
  const all = playersSnap.docs.map((d) => d.data() as PlayerDoc);
  // quem jogou este episódio nesta sessão (a corrida do selo ⚡ é entre elas)
  const peers = all.filter((p) => effectiveEpisode(p, c.session.episodeId) === ep);
  const players = onlyTeams ? all.filter((p) => onlyTeams.includes(p.teamId)) : peers;
  const matches = Object.fromEntries(
    Object.entries(winners).map(([id, winner]) => [id, { winner }]),
  );
  const grants = cardsToGrant(players, matches);
  // Cofre mais rápido da turma (selo ⚡): o menor horário entre quem resolveu
  const vaultTimes = [...peers, ...players]
    .map((p) => p.progress.vaultSolvedAt?.toMillis?.())
    .filter((t): t is number => typeof t === 'number');
  const fastest = vaultTimes.length ? Math.min(...vaultTimes) : null;
  let granted = 0;
  for (const g of grants) {
    const p = players.find((x) => x.teamId === g.teamId);
    if (!p?.side) continue;
    const side = p.side;
    const ref = doc(db, 'classes', c.session.classId, 'teams', g.teamId);
    await runTransaction(db, async (tx) => {
      const t = (await tx.get(ref)).data() as TeamDoc | undefined;
      if (!t) return;
      const now = Timestamp.now();
      const cards = addCard(t.cards, ep, g.variant, now) ?? t.cards ?? [];
      const winner = p.matchId ? (winners[p.matchId] ?? null) : null;
      const stamps = addStamp(t.stamps, { episodeId: ep, side, result: stampResult(side, winner) });
      // pista falada: etapa 1 do cadeado que espera a transmissão (cartão, cifra, entrada)
      const spokenKeys =
        extra.episode && extra.level
          ? ([0, 1, 2] as const)
              .map((slot) => resolveChallenge(extra.episode!, side, extra.level!, slot, 0))
              .filter(needsTransmission)
              .map((ch) => ch.key)
          : [];
      const vaultAt = p.progress.vaultSolvedAt?.toMillis?.();
      const ids = badgesEarned({
        episodeId: ep,
        side,
        winner,
        vaultLeader: p.matchId ? (extra.leaders[p.matchId] ?? null) : null,
        vaultSolved: typeof vaultAt === 'number',
        fastestVault: typeof vaultAt === 'number' && vaultAt === fastest,
        hints: p.hints,
        misses: p.misses,
        spokenKeys,
        spokenOpened: p.progress.lockIndex >= 3,
        bonusSolved: !!p.bonusSolvedAt,
        // Aliança (Ep. 5) não é lado: não conta para o Duas Caras
        stamps: extra.episode?.alliance ? stamps.filter((x) => x.episodeId !== ep) : stamps,
        cardEpisodes: cards.map((x) => x.episodeId),
        seasonEpisodes: extra.seasonEpisodes,
      });
      const badges = addBadges(t.badges, ids, ep, now);
      tx.update(ref, { cards, stamps, badges, episodesPlayed: stamps.length });
      granted++;
    });
  }
  return granted;
}
