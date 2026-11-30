/**
 * Regras do Firestore — SPEC-02 F: tentativas (a dupla só cria as próprias) e resumo do relatório.
 */
import { readFileSync } from 'node:fs';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

let env: RulesTestEnvironment;
const ANA = { uid: 'ana-uid', email: 'ana@escola.br' };
const asTeam = (teamId: string) =>
  env
    .authenticatedContext(`team_${teamId}_s1`, {
      role: 'team',
      teamId,
      classId: 'turma',
      sessionId: 's1',
      firebase: { sign_in_provider: 'custom' },
    })
    .firestore() as unknown as Firestore;
const asAna = () =>
  env
    .authenticatedContext(ANA.uid, {
      email: ANA.email,
      email_verified: true,
      firebase: { sign_in_provider: 'google.com' },
    })
    .firestore() as unknown as Firestore;

const attempt = (teamId: string) => ({
  teamId,
  episodeId: 'ep1',
  challengeKey: 'red-lock1',
  level: 'B',
  side: 'red',
  correct: true,
  hintLevel: 0,
  msSinceChallengeStart: 30000,
  at: serverTimestamp(),
});

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-cacada',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
afterAll(async () => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'allowedInstructors', ANA.email), {
      email: ANA.email,
      role: 'instructor',
      active: true,
    });
    await setDoc(doc(db, 'classes', 'turma'), { instructorId: ANA.uid, archived: false });
    await setDoc(doc(db, 'sessions', 's1'), {
      classId: 'turma',
      instructorId: ANA.uid,
      status: 'open',
      phase: 'locks',
      expiresAt: new Date(Date.now() + 3600_000),
    });
  });
});

describe('relatório da turma (SPEC-02 F)', () => {
  it('a dupla registra só as próprias tentativas e não lê as das outras', async () => {
    const col = (db: Firestore) => collection(db, 'sessions', 's1', 'attempts');
    await assertSucceeds(addDoc(col(asTeam('a')), attempt('a')));
    await assertFails(addDoc(col(asTeam('a')), attempt('b')));
    await assertFails(addDoc(col(asTeam('a')), { ...attempt('a'), nome: 'Maria' }));
    await assertFails(getDocs(col(asTeam('a'))));
    await assertSucceeds(getDocs(col(asAna())));
  });
  it('o resumo é da dona da turma; a dupla não lê', async () => {
    const ref = (db: Firestore) => doc(db, 'classes', 'turma', 'reports', 'ep1');
    await assertSucceeds(setDoc(ref(asAna()), { episodeId: 'ep1', teams: 2, attempts: 4 }));
    await assertSucceeds(getDoc(ref(asAna())));
    await assertFails(getDoc(ref(asTeam('a'))));
    await assertFails(setDoc(ref(asTeam('a')), { episodeId: 'ep1', teams: 9, attempts: 9 }));
  });
});

describe('primeiro nome dos alunos (30/11)', () => {
  it('a dupla escreve o próprio nome (1 ou 2, sem sobrenome); não mexe na ficha de outra', async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      for (const t of ['a', 'b'])
        await setDoc(doc(ctx.firestore(), 'classes', 'turma', 'teams', t), {
          cityName: t,
          totalPoints: 0,
        });
    });
    const ref = (db: Firestore, t: string) => doc(db, 'classes', 'turma', 'teams', t);
    await assertSucceeds(updateDoc(ref(asTeam('a'), 'a'), { firstNames: ['Ana', 'Leo'] }));
    await assertFails(updateDoc(ref(asTeam('a'), 'a'), { firstNames: ['Ana Souza'] }));
    await assertFails(updateDoc(ref(asTeam('a'), 'a'), { firstNames: ['Ana', 'Leo', 'Bia'] }));
    await assertFails(updateDoc(ref(asTeam('a'), 'b'), { firstNames: ['Zé'] }));
    await assertSucceeds(updateDoc(ref(asAna(), 'b'), { firstNames: ['Bia'] }));
  });
});

describe('trocar de episódio na mesma sessão (30/11)', () => {
  const player = (teamId: string) => ({
    teamId,
    uid: `team_${teamId}_s1`,
    side: 'red',
    matchId: null,
    connected: true,
    lastSeenAt: null,
    progress: {
      lockIndex: 3,
      locksOpenedAt: [null, null, null],
      vaultSolvedAt: null,
      eventResult: 'ok',
      jailUntil: null,
      heardTransmission: true,
    },
    hints: { 'red-lock1': 1 },
    helpUsed: true,
    abilities: { owned: ['shield'], used: [] },
    solvedCount: 4,
    episodePoints: 6,
    finishedAt: null,
  });
  const machine = (teamId: string) => ({
    redTeamId: teamId,
    blueTeamId: null,
    machineSide: 'blue',
    bar: 0,
    effects: [],
    vaultLeader: null,
    winner: null,
    resolvedAt: null,
    log: [],
    machine: { lockIndex: 0, phase: null, nextAt: null, vaultSolved: false, usedAbilities: [] },
    episodeId: 'ep2',
  });
  beforeEach(async () => {
    await env.withSecurityRulesDisabled(async (ctx) => {
      for (const t of ['a', 'b'])
        await setDoc(doc(ctx.firestore(), 'sessions', 's1', 'players', t), player(t));
    });
  });
  const pRef = (db: Firestore, t: string) => doc(db, 'sessions', 's1', 'players', t);

  it('a Narradora passa a dupla: episódio novo e tudo recomeça (o cadeado pode voltar)', async () => {
    await assertSucceeds(
      updateDoc(pRef(asAna(), 'a'), {
        episodeOverride: 'ep2',
        phaseOverride: 'planning',
        side: null,
        mode: null,
        matchId: null,
        progress: { ...player('a').progress, lockIndex: 0, heardTransmission: false },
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
      }),
    );
    await assertFails(updateDoc(pRef(asAna(), 'a'), { episodeOverride: 'qualquer' }));
    // a dupla não troca de episódio sozinha nem volta o cadeado
    await assertFails(updateDoc(pRef(asTeam('b'), 'b'), { episodeOverride: 'ep3' }));
    await assertFails(
      updateDoc(pRef(asTeam('b'), 'b'), {
        progress: { ...player('b').progress, lockIndex: 0 },
      }),
    );
  });

  it('em outro episódio, a dupla cria o próprio robô `maq_{dupla}_epN`, e só o dela', async () => {
    const mRef = (db: Firestore, id: string) => doc(db, 'sessions', 's1', 'matches', id);
    await assertSucceeds(setDoc(mRef(asTeam('a'), 'maq_a_ep2'), machine('a')));
    await assertSucceeds(updateDoc(pRef(asTeam('a'), 'a'), { matchId: 'maq_a_ep2' }));
    await assertFails(setDoc(mRef(asTeam('a'), 'maq_b_ep2'), machine('a')));
    await assertFails(setDoc(mRef(asTeam('a'), 'maq_a_x'), machine('a')));
    await assertFails(updateDoc(pRef(asTeam('b'), 'b'), { matchId: 'maq_a_ep2' }));
    await assertSucceeds(setDoc(mRef(asAna(), 'maq_b_ep3'), { ...machine('b'), episodeId: 'ep3' }));
  });

  it('a turma toda mudou: a dona troca o episódio da sessão (e marca os confrontos antigos)', async () => {
    const sRef = (db: Firestore) => doc(db, 'sessions', 's1');
    await assertSucceeds(
      updateDoc(sRef(asAna()), {
        episodeId: 'ep3',
        alsoPlayed: ['ep1'],
        phase: 'planning',
        matchesFormed: false,
        museumEvent: { status: 'idle', startedAt: null, triggeredBy: null },
        'history.previously': null,
      }),
    );
    await assertFails(updateDoc(sRef(asAna()), { episodeId: 'qualquer' }));
    await assertFails(updateDoc(sRef(asTeam('a')), { episodeId: 'ep4' }));
    await env.withSecurityRulesDisabled(async (ctx) => {
      await setDoc(doc(ctx.firestore(), 'sessions', 's1', 'matches', 'pvp_a_b'), {
        ...machine('a'),
        episodeId: null,
      });
    });
    const m = (db: Firestore) => doc(db, 'sessions', 's1', 'matches', 'pvp_a_b');
    await assertSucceeds(updateDoc(m(asAna()), { episodeId: 'ep1' }));
    await assertFails(updateDoc(m(asTeam('a')), { episodeId: 'ep2' }));
  });
});
