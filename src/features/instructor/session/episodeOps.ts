/**
 * Trocar de episódio na mesma sessão (pedido da May, 30/11): a Narradora passa a dupla que
 * terminou para outro episódio e libera as fases desse grupo (RN-05: nada abre sozinho).
 */
import {
  arrayUnion,
  collection,
  doc,
  getDocFromServer,
  getDocsFromServer,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
  type DocumentReference,
} from 'firebase/firestore';
import { loadEpisode } from '@/content/episodes';
import type { Episode } from '@/content/types';
import {
  balancedSide,
  effectiveEpisode,
  freshEpisodeFields,
  machineMatchIdFor,
  episodeNumber,
  majorityEpisode,
  sessionSwitchPlan,
} from '@/engine/episodeSwitch';
import { pickAutoEventAt } from '@/engine/museumEvent';
import { newMatchDoc } from '@/features/game/actions';
import { getFirebase } from '@/lib/firebase';
import type { Level, MatchDoc, Phase, PlayerDoc, Side } from '@/types/domain';
import {
  formAlliance,
  grantEpisodeCards,
  markVaultLeaders,
  resolveOpenMatches,
  type Ctx,
} from './matchOps';

type Extra = { level: Level | null; seasonEpisodes: string[] };

const db = () => getFirebase().db;
const playerRef = (c: Ctx, teamId: string) => doc(db(), 'sessions', c.sessionId, 'players', teamId);
const matchRef = (c: Ctx, id: string) => doc(db(), 'sessions', c.sessionId, 'matches', id);
const other = (s: Side): Side => (s === 'red' ? 'blue' : 'red');

async function read<T>(ref: DocumentReference): Promise<T | null> {
  const snap = await getDocFromServer(ref);
  return snap.exists() ? (snap.data() as T) : null;
}

/**
 * Passa a dupla para o episódio `target`. Antes, fecha o episódio em que ela estava:
 * - contra a máquina: o confronto é decidido agora (Cofre ou barra, RN-20);
 * - contra outra dupla que ainda joga: o robô assume o lugar dela (a rival continua);
 * - a dupla ganha a carta, o carimbo e os selos do episódio que terminou.
 * Depois, recomeça no planejamento do episódio novo (pontos do dia continuam).
 */
export async function moveTeamToEpisode(
  c: Ctx,
  teamId: string,
  target: string,
  extra: Extra,
): Promise<boolean> {
  const p = await read<PlayerDoc>(playerRef(c, teamId));
  if (!p) return false;
  const from = effectiveEpisode(p, c.session.episodeId);
  if (from === target) return false;

  let winners: Record<string, MatchDoc['winner']> = {};
  let leaders: Record<string, MatchDoc['vaultLeader']> = {};
  if (p.matchId) {
    const m = await read<MatchDoc>(matchRef(c, p.matchId));
    if (m && !m.winner && !m.coop && m.redTeamId && m.blueTeamId && p.side) {
      // rival humana ainda jogando: o robô entra no lugar da dupla que saiu
      await updateDoc(matchRef(c, p.matchId), {
        [p.side === 'red' ? 'redTeamId' : 'blueTeamId']: null,
        machineSide: p.side,
        machine: {
          lockIndex: p.progress.lockIndex,
          phase: null,
          nextAt: null,
          vaultSolved: false,
          usedAbilities: [],
        },
      });
    } else if (m && !m.coop) {
      ({ winners, leaders } = await resolveOpenMatches(c, [p.matchId]));
    }
  }
  if (p.side) {
    const episode = await loadEpisode(from).catch(() => null);
    await grantEpisodeCards(
      c,
      winners,
      {
        leaders,
        episode,
        level: extra.level,
        seasonEpisodes: extra.seasonEpisodes,
        episodeId: from,
      },
      [teamId],
    );
  }
  await updateDoc(playerRef(c, teamId), freshEpisodeFields(target, c.session.episodeId, p));
  return true;
}

/**
 * Libera uma fase para o grupo de duplas que está em `episode` (fora do episódio da turma).
 * Cadeados: cada dupla entra contra a máquina (ou forma a Aliança, no Ep. 5).
 * Cofre: vantagem de quem está na frente (RN-18). Fim: resultado pela barra, carta e selos.
 */
export async function setGroupPhase(
  c: Ctx,
  episode: Episode,
  teamIds: string[],
  phase: Phase,
  extra: Extra,
): Promise<void> {
  const players = (await Promise.all(teamIds.map((t) => read<PlayerDoc>(playerRef(c, t))))).filter(
    (p): p is PlayerDoc => !!p,
  );
  const matchIds = players.map((p) => p.matchId).filter((m): m is string => !!m);

  if (phase === 'locks') {
    if (episode.alliance) {
      await formAlliance(
        c,
        players.filter((p) => !p.matchId).map((p) => p.teamId),
        episode.id,
      );
    } else {
      const batch = writeBatch(db());
      const sides = [...players];
      for (const p of players) {
        if (p.matchId) continue;
        const side = p.side ?? balancedSide(sides);
        const i = sides.findIndex((x) => x.teamId === p.teamId);
        sides[i] = { ...p, side };
        const id = machineMatchIdFor(p.teamId, episode.id);
        batch.set(matchRef(c, id), {
          ...newMatchDoc(
            side === 'red' ? p.teamId : null,
            side === 'blue' ? p.teamId : null,
            other(side),
          ),
          episodeId: episode.id,
        });
        batch.update(playerRef(c, p.teamId), { matchId: id, side, mode: 'maquina' });
      }
      await batch.commit();
    }
  }
  if (phase === 'vault' && matchIds.length) await markVaultLeaders(c, matchIds);
  if (phase === 'end') {
    const { winners, leaders } = matchIds.length
      ? await resolveOpenMatches(c, matchIds)
      : { winners: {}, leaders: {} };
    await grantEpisodeCards(
      c,
      winners,
      {
        leaders,
        episode,
        level: extra.level,
        seasonEpisodes: extra.seasonEpisodes,
        episodeId: episode.id,
      },
      teamIds,
    );
  }
  const batch = writeBatch(db());
  for (const t of teamIds) batch.update(playerRef(c, t), { phaseOverride: phase });
  await batch.commit();
}

/** A Narradora falou a pista do episódio do grupo em voz alta: libera quem esperava (RN-45). */
export async function markGroupHeard(c: Ctx, teamIds: string[]): Promise<void> {
  const batch = writeBatch(db());
  for (const t of teamIds) batch.update(playerRef(c, t), { 'progress.heardTransmission': true });
  await batch.commit();
}

/**
 * A sessão passa a ser do episódio `target` (30/11 → 01/12). Fases, transmissão, alarme do museu
 * (que pode acontecer de novo) e botões do painel seguem o episódio novo. **Só mexe em quem está
 * em `target`**: quem está em outro episódio (à frente ou atrás) continua exatamente onde está,
 * com o episódio e a fase dele (`sessionSwitchPlan`). Os confrontos antigos ficam marcados com o
 * episódio deles. Devolve o episódio novo, ou `null` se ninguém está em `target`.
 */
export async function switchSessionEpisode(c: Ctx, target: string): Promise<string | null> {
  const fb = db();
  const playersSnap = await getDocsFromServer(collection(fb, 'sessions', c.sessionId, 'players'));
  const players = playersSnap.docs.map((d) => d.data() as PlayerDoc);
  const plan = sessionSwitchPlan(players, c.session.episodeId, c.session.phase, target);
  if (!plan) return null;
  const old = c.session.episodeId;
  const matches = await getDocsFromServer(collection(fb, 'sessions', c.sessionId, 'matches'));
  const batch = writeBatch(fb);
  for (const m of matches.docs)
    if (!(m.data() as MatchDoc).episodeId) batch.update(m.ref, { episodeId: old });
  for (const p of players)
    batch.update(playerRef(c, p.teamId), {
      ...plan.updates[p.teamId],
      // o alarme do episódio novo vale para quem está nele; os outros ficam como estavam
      ...(plan.joining.includes(p.teamId) ? { 'progress.eventResult': 'pending' } : {}),
    });
  batch.update(doc(fb, 'sessions', c.sessionId), {
    episodeId: plan.episodeId,
    alsoPlayed: arrayUnion(old),
    phase: plan.phase,
    phaseStartedAt: serverTimestamp(),
    matchesFormed: players.some((p) => plan.joining.includes(p.teamId) && !!p.matchId),
    transmission: { active: false, id: '', startedAt: null },
    museumEvent: { status: 'idle', startedAt: null, triggeredBy: null },
    autoEventAt: plan.phase === 'locks' ? Timestamp.fromMillis(pickAutoEventAt(Date.now())) : null,
    'history.previously': null,
  });
  await batch.commit();
  return plan.episodeId;
}

/** Ninguém ficou no episódio da sessão: ela vai para o episódio com mais duplas. */
export async function switchIfClassEmpty(c: Ctx): Promise<string | null> {
  const playersSnap = await getDocsFromServer(collection(db(), 'sessions', c.sessionId, 'players'));
  const target = majorityEpisode(
    playersSnap.docs.map((d) => d.data() as PlayerDoc),
    c.session.episodeId,
  );
  return target ? switchSessionEpisode(c, target) : null;
}

/**
 * A turma muda para `target`: passa **só quem está atrás** dele (fecha o episódio de cada uma,
 * com carta e selos). Quem já está em `target` ou mais à frente continua onde está (01/12).
 * Depois, a sessão vira de `target`.
 */
export async function moveWholeClass(c: Ctx, target: string, extra: Extra): Promise<void> {
  const fb = db();
  const playersSnap = await getDocsFromServer(collection(fb, 'sessions', c.sessionId, 'players'));
  for (const d of playersSnap.docs) {
    const p = d.data() as PlayerDoc;
    if (episodeNumber(effectiveEpisode(p, c.session.episodeId)) < episodeNumber(target))
      await moveTeamToEpisode(c, p.teamId, target, extra);
  }
  await switchSessionEpisode(c, target);
}

/**
 * Passa as duplas para `target`, uma por vez. Se com isso não sobrou ninguém no episódio da
 * sessão, ela vai para o episódio com mais duplas. Devolve o episódio novo da sessão (ou `null`).
 */
export async function moveTeams(
  c: Ctx,
  teamIds: string[],
  target: string,
  extra: Extra,
): Promise<string | null> {
  for (const t of teamIds) await moveTeamToEpisode(c, t, target, extra);
  return switchIfClassEmpty(c);
}
