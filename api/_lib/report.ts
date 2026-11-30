/**
 * SPEC-02 F2: o relatório sobrevive à limpeza. Antes de apagar sessões, o servidor guarda o resumo
 * de cada episódio da turma em `classes/{classId}/reports/{episodeId}` (só números).
 * 30/11: uma sessão pode ter duplas em episódios diferentes (`splitSessionByEpisode`).
 */
import { FieldValue, type Firestore } from 'firebase-admin/firestore';
import {
  episodeReport,
  splitSessionByEpisode,
  type Attempt,
  type MatchLite,
  type PlayerLite,
} from '../../src/engine/report.js';

/** Guarda o resumo de todos os episódios jogados pela turma. Devolve os episódios salvos. */
export async function saveClassReports(db: Firestore, classId: string): Promise<string[]> {
  const all = await db.collection('sessions').where('classId', '==', classId).get();
  const byEp = new Map<
    string,
    { s: number; a: Attempt[]; p: PlayerLite[]; m: MatchLite[]; h: Record<string, number> }
  >();
  for (const s of all.docs) {
    const [a, p, m, h] = await Promise.all([
      s.ref.collection('attempts').get(),
      s.ref.collection('players').get(),
      s.ref.collection('matches').get(),
      s.ref.collection('helpRequests').get(),
    ]);
    const split = splitSessionByEpisode({
      episodeId: String(s.data().episodeId),
      attempts: a.docs.map((d) => d.data() as Attempt),
      players: p.docs.map((d) => d.data() as PlayerLite),
      matches: m.docs.map((d) => d.data() as MatchLite),
      help: h.docs.map((d) => d.data() as { teamId?: string; challengeKey?: string }),
    });
    for (const [ep, b] of split) {
      if (ep !== s.data().episodeId && !b.attempts.length && !b.players.length) continue;
      const cur = byEp.get(ep) ?? { s: 0, a: [], p: [], m: [], h: {} };
      cur.s++;
      cur.a.push(...b.attempts);
      cur.p.push(...b.players);
      cur.m.push(...b.matches);
      for (const [k, n] of Object.entries(b.helpByKey)) cur.h[k] = (cur.h[k] ?? 0) + n;
      byEp.set(ep, cur);
    }
  }
  const saved: string[] = [];
  for (const [episodeId, v] of byEp) {
    if (!v.a.length && !v.p.some((p) => p.side)) continue;
    const report = episodeReport({
      episodeId,
      sessions: v.s,
      attempts: v.a,
      players: v.p,
      matches: v.m,
      helpByKey: v.h,
    });
    await db
      .doc(`classes/${classId}/reports/${episodeId}`)
      .set({ ...report, updatedAt: FieldValue.serverTimestamp() });
    saved.push(episodeId);
  }
  return saved;
}
