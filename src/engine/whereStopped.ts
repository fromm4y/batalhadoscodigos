/**
 * Onde a dupla parou no episódio (pedido da May, 01/12): uma trilha (3 cadeados, Cofre e missão
 * bônus) e uma frase curta para o painel da Narradora. Função pura (sem Firebase).
 */
import type { Episode } from '@/content/types';
import type { Level, Phase, PlayerDoc } from '@/types/domain';
import { resolveChallenge } from './challenges';

export type TrailStep = { id: string; label: string; state: 'done' | 'current' | 'todo' };

export type WhereStopped = {
  /** frase principal ("Cadeado 2 · etapa 2 de 2 — Dossiê do alvo") */
  headline: string;
  /** dicas e erros no desafio atual, se houver */
  detail: string | null;
  trail: TrailStep[];
};

type P = Pick<
  PlayerDoc,
  'side' | 'progress' | 'hints' | 'misses' | 'bonusSolvedAt' | 'phaseOverride'
>;

const LOCK_LABELS = ['Cadeado 1', 'Cadeado 2', 'Cadeado 3'] as const;

export function whereStopped(
  sessionPhase: Phase,
  p: P,
  episode: Episode | null,
  level: Level | null,
): WhereStopped {
  const phase = p.phaseOverride ?? sessionPhase;
  const lock = p.progress.lockIndex;
  const vaultDone = !!p.progress.vaultSolvedAt;
  const hasBonus = !!(episode && p.side && episode.sides[p.side].bonus);
  const bonusDone = !!p.bonusSolvedAt;

  const inLocks = phase === 'locks' && lock < 3;
  const inVault = phase === 'vault' && !vaultDone;
  const inBonus = (phase === 'vault' || phase === 'end') && vaultDone && hasBonus && !bonusDone;
  const step = inVault ? (p.progress.vaultStep ?? 0) : (p.progress.step ?? 0);

  const trail: TrailStep[] = LOCK_LABELS.map((label, i) => ({
    id: `lock${i + 1}`,
    label,
    state: i < lock ? 'done' : inLocks && i === lock ? 'current' : 'todo',
  }));
  trail.push({
    id: 'vault',
    label: 'Cofre',
    state: vaultDone ? 'done' : inVault ? 'current' : 'todo',
  });
  if (hasBonus)
    trail.push({
      id: 'bonus',
      label: 'Missão bônus',
      state: bonusDone ? 'done' : inBonus ? 'current' : 'todo',
    });

  // título do desafio atual (precisa do lado, do nível e do episódio)
  const slot = inLocks ? (lock as 0 | 1 | 2) : inVault ? 'vault' : null;
  const challenge =
    slot !== null && episode && level && p.side
      ? resolveChallenge(episode, p.side, level, slot, step as 0 | 1)
      : null;
  const where = slot === 'vault' ? 'Cofre' : slot !== null ? LOCK_LABELS[slot] : '';
  const title = challenge ? ` — “${challenge.title}”` : '';

  let headline: string;
  if (phase === 'lobby') headline = 'No lobby, esperando começar';
  else if (phase === 'planning')
    headline = p.side ? 'Planejamento · já escolheu o lado' : 'Planejamento · escolhendo o lado';
  else if (inLocks || inVault) {
    headline = `${where} · etapa ${step + 1} de 2${title}`;
    if (inVault && lock < 3) headline += ` (chegou com ${lock} de 3 cadeados)`;
  } else if (phase === 'locks') headline = 'Abriu os 3 cadeados · esperando o Cofre';
  else if (inBonus) headline = 'Abriu o Cofre! Agora na missão bônus';
  else if (vaultDone && bonusDone) headline = 'Terminou tudo: Cofre e missão bônus 🌟';
  else if (vaultDone) headline = 'Abriu o Cofre · terminou o episódio';
  else headline = `Fim do episódio · ${lock} de 3 cadeados, Cofre fechado`;

  let detail: string | null = null;
  if (challenge) {
    const hint = p.hints?.[challenge.key] ?? 0;
    const misses = p.misses?.[challenge.key] ?? 0;
    const bits = [
      hint ? `💡 usou a Dica ${hint}` : null,
      misses ? `❌ ${misses} erro${misses > 1 ? 's' : ''} neste desafio` : null,
    ].filter(Boolean);
    detail = bits.length ? bits.join(' · ') : null;
  }
  return { headline, detail, trail };
}
